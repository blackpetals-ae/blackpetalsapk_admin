// The App builder: the layout of the app's pages ({ home, pages }).
// GET    /api/layout               the saved draft and the list of earlier versions
// GET    /api/layout?version=<id>  one earlier version, to load in the builder
// PUT    /api/layout { layout, draft: true }  super admin saves a draft; the app doesn't change
// PUT    /api/layout { layout }               super admin publishes; other app settings stay as saved
// DELETE /api/layout               super admin throws the draft away
import { handler, body } from './_lib/http.js'
import { HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'
import { deleteDraft, readConfig, readHistory, readLayout, recordPublish, saveDraft, writeConfig } from './_lib/store.js'
import { legacyBanner } from '../src/shared/homeLayout.js'
import { layoutProblems, withPageDefaults } from '../src/shared/pages.js'

const isPage = (p) => Array.isArray(p?.sections) && p.sections.every((s) => s?.id && s.type)

function readBody(req) {
  const { layout, draft } = body(req)
  const custom = layout?.pages?.custom
  if (!isPage(layout?.home) || !Array.isArray(custom) || !custom.every((p) => p?.id && typeof p.title === 'string' && isPage(p))) {
    throw new HttpError(400, 'App layout is invalid')
  }
  return { draft: draft === true, layout: { home: { sections: layout.home.sections }, pages: withPageDefaults(layout.pages) } }
}

export default handler({
  GET: async (req) => {
    requireSuper(await getUser(req))
    const { version } = req.query
    if (!version) return readHistory()
    if (!/^v-\d+$/.test(version)) throw new HttpError(400, 'Unknown version')
    return { layout: await readLayout(version) }
  },
  PUT: async (req) => {
    const user = await getUser(req)
    requireSuper(user)
    const { layout, draft } = readBody(req)
    const by = user.name || user.email
    if (draft) return { ok: true, at: await saveDraft(layout, by) }

    const problems = layoutProblems(layout)
    if (problems.length) throw new HttpError(400, problems[0])
    const current = await readConfig()
    // Older app versions still read the single banner.
    const updatedAt = await writeConfig({ ...current.config, ...layout, banner: legacyBanner(layout.home) })
    // The app is already updated here, so a problem with the history must not look like a failed publish.
    try {
      await recordPublish(layout, by, current.saved ? { home: current.config.home, pages: current.config.pages } : null)
    } catch (e) {
      console.error(e)
      return { ok: true, updatedAt, historyFailed: true }
    }
    return { ok: true, updatedAt }
  },
  DELETE: async (req) => {
    requireSuper(await getUser(req))
    await deleteDraft()
  },
})
