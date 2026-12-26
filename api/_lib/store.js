// Where App Studio keeps things in Shopify, as metaobjects:
//   bp_app_config / main      what the app reads (public to the app's Storefront token)
//   bp_app_layout / draft     the saved draft of the App builder (private)
//   bp_app_layout / v-<time>  the layouts that were published (private)
import { admin, check, HttpError } from './shopify.js'
import { withDefaults } from '../../src/shared/appConfig.js'

const CONFIG = 'bp_app_config'
const LAYOUT = 'bp_app_layout'
const KEEP_VERSIONS = 20
const MAX_BYTES = 120_000 // Shopify limits how much one JSON field holds

const DEFINITIONS = {
  [CONFIG]: {
    name: 'Black Petals app settings',
    access: { storefront: 'PUBLIC_READ' },
    fieldDefinitions: [{ key: 'config', name: 'Config', type: 'json' }],
  },
  [LAYOUT]: {
    name: 'Black Petals app layouts',
    access: { storefront: 'NONE' },
    fieldDefinitions: [
      { key: 'layout', name: 'Layout', type: 'json' },
      { key: 'by', name: 'Saved by', type: 'single_line_text_field' },
    ],
  },
}

async function isDefined(type) {
  const d = await admin(`query { metaobjectDefinitionByType(type: "${type}") { id } }`)
  return !!d.metaobjectDefinitionByType
}

async function ensureDefinition(type) {
  if (await isDefined(type)) return
  const d = await admin(
    `mutation($def: MetaobjectDefinitionCreateInput!) { metaobjectDefinitionCreate(definition: $def) {
      metaobjectDefinition { id } userErrors { field message } } }`,
    { def: { type, ...DEFINITIONS[type] } },
  )
  check(d.metaobjectDefinitionCreate)
}

async function save(type, handle, fields) {
  for (const value of Object.values(fields)) {
    if (new TextEncoder().encode(value).length > MAX_BYTES) throw new HttpError(400, 'The app layout has become too big to save. Remove some sections or pages.')
  }
  await ensureDefinition(type)
  const d = await admin(
    `mutation($h: MetaobjectHandleInput!, $m: MetaobjectUpsertInput!) { metaobjectUpsert(handle: $h, metaobject: $m) {
      metaobject { id updatedAt } userErrors { field message } } }`,
    { h: { type, handle }, m: { fields: Object.entries(fields).map(([key, value]) => ({ key, value })) } },
  )
  return check(d.metaobjectUpsert).metaobject.updatedAt
}

async function remove(id) {
  const d = await admin(`mutation($id: ID!) { metaobjectDelete(id: $id) { deletedId userErrors { field message } } }`, { id })
  check(d.metaobjectDelete)
}

export async function readConfig() {
  const d = await admin(`query { metaobjectByHandle(handle: { type: "${CONFIG}", handle: "main" }) { field(key: "config") { value } updatedAt } }`)
  const value = d.metaobjectByHandle?.field?.value
  return { config: withDefaults(value ? JSON.parse(value) : null), saved: !!value, updatedAt: d.metaobjectByHandle?.updatedAt ?? null }
}

export const writeConfig = (config) => save(CONFIG, 'main', { config: JSON.stringify(config) })

// Newest first, without the layouts themselves.
async function listLayouts() {
  if (!(await isDefined(LAYOUT))) return []
  const d = await admin(`query { metaobjects(type: "${LAYOUT}", first: 100, sortKey: "updated_at", reverse: true) {
    nodes { id handle updatedAt by: field(key: "by") { value } } } }`)
  return d.metaobjects.nodes.map((n) => ({ gid: n.id, handle: n.handle, at: n.updatedAt, by: n.by?.value ?? '' }))
}

export async function readLayout(handle) {
  const d = await admin(
    `query($h: MetaobjectHandleInput!) { metaobjectByHandle(handle: $h) { field(key: "layout") { value } } }`,
    { h: { type: LAYOUT, handle } },
  )
  const value = d.metaobjectByHandle?.field?.value
  if (!value) throw new HttpError(404, 'This version no longer exists')
  return JSON.parse(value)
}

export async function readHistory() {
  const all = await listLayouts()
  const draft = all.find((x) => x.handle === 'draft')
  return {
    draft: draft ? { at: draft.at, by: draft.by, layout: await readLayout('draft') } : null,
    versions: all.filter((x) => x.handle !== 'draft').slice(0, KEEP_VERSIONS).map(({ handle, at, by }) => ({ id: handle, at, by })),
  }
}

const saveLayout = (handle, layout, by) => save(LAYOUT, handle, { layout: JSON.stringify(layout), by })

export const saveDraft = (layout, by) => saveLayout('draft', layout, by)

export async function deleteDraft() {
  const draft = (await listLayouts()).find((x) => x.handle === 'draft')
  if (draft) await remove(draft.gid)
}

// After a publish: remember the layout, drop the draft and the oldest versions.
// `previous` is what was live before, kept too when there is no version of it yet.
export async function recordPublish(layout, by, previous) {
  const before = await listLayouts()
  const now = Date.now()
  if (previous && !before.some((x) => x.handle !== 'draft')) await saveLayout(`v-${now - 1}`, previous, 'Before the App builder')
  await saveLayout(`v-${now}`, layout, by)
  const versions = before.filter((x) => x.handle !== 'draft')
  const old = versions.slice(KEEP_VERSIONS - 1)
  const draft = before.find((x) => x.handle === 'draft')
  for (const x of draft ? [draft, ...old] : old) await remove(x.gid)
}
