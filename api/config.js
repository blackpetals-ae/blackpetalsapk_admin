// GET /api/config — the settings the app reads (home layout, time slots, emirates, pickup, branches)
// PUT /api/config — super admin saves them; the app picks them up next time it opens.
// Stored as Shopify metaobject bp_app_config/main (JSON), readable by the app's Storefront token.
import { handler, body } from './_lib/http.js'
import { admin, check, HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'
import { withDefaults } from '../src/shared/appConfig.js'
import { homeProblems, legacyBanner } from '../src/shared/homeLayout.js'
import { controlProblems, withControlDefaults } from '../src/shared/appControls.js'

const TYPE = 'bp_app_config'

async function ensureDefinition() {
  const d = await admin(`query { metaobjectDefinitionByType(type: "${TYPE}") { id } }`)
  if (d.metaobjectDefinitionByType) return
  const c = await admin(
    `mutation($def: MetaobjectDefinitionCreateInput!) { metaobjectDefinitionCreate(definition: $def) {
      metaobjectDefinition { id } userErrors { field message } } }`,
    {
      def: {
        type: TYPE,
        name: 'Black Petals app settings',
        access: { storefront: 'PUBLIC_READ' },
        fieldDefinitions: [{ key: 'config', name: 'Config', type: 'json' }],
      },
    },
  )
  check(c.metaobjectDefinitionCreate)
}

export default handler({
  GET: async (req) => {
    await getUser(req)
    const d = await admin(`query { metaobjectByHandle(handle: { type: "${TYPE}", handle: "main" }) { field(key: "config") { value } updatedAt } }`)
    const value = d.metaobjectByHandle?.field?.value
    return { config: withDefaults(value ? JSON.parse(value) : null), saved: !!value, updatedAt: d.metaobjectByHandle?.updatedAt ?? null }
  },
  PUT: async (req) => {
    requireSuper(await getUser(req))
    const config = body(req).config
    if (!config || !Array.isArray(config.timeSlots) || !config.timeSlots.length) throw new HttpError(400, 'Add at least one time slot')
    if (!Array.isArray(config.branches) || !config.branches.every((b) => b.id && b.name && typeof b.lat === 'number')) {
      throw new HttpError(400, 'Branch list is invalid')
    }
    if (config.home) {
      if (!Array.isArray(config.home.sections)) throw new HttpError(400, 'Home layout is invalid')
      const problems = homeProblems(config.home)
      if (problems.length) throw new HttpError(400, problems[0])
      config.banner = legacyBanner(config.home) // older app versions still read the single banner
    }
    Object.assign(config, withControlDefaults(config))
    const controls = controlProblems(config)
    if (controls.length) throw new HttpError(400, controls[0])
    await ensureDefinition()
    const d = await admin(
      `mutation($h: MetaobjectHandleInput!, $m: MetaobjectUpsertInput!) { metaobjectUpsert(handle: $h, metaobject: $m) {
        metaobject { id updatedAt } userErrors { field message } } }`,
      { h: { type: TYPE, handle: 'main' }, m: { fields: [{ key: 'config', value: JSON.stringify(config) }] } },
    )
    return { ok: true, updatedAt: check(d.metaobjectUpsert).metaobject.updatedAt }
  },
})
