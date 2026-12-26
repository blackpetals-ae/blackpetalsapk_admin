// GET /api/config — everything the app reads (page layouts, menu, texts, time slots, branches…)
// PUT /api/config — super admin saves the settings; the app picks them up next time it opens.
// The page layouts are published by /api/layout, so saving settings never changes them.
import { handler, body } from './_lib/http.js'
import { HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'
import { readConfig, writeConfig } from './_lib/store.js'
import { controlProblems, withControlDefaults } from '../src/shared/appControls.js'

export default handler({
  GET: async (req) => {
    await getUser(req)
    return readConfig()
  },
  PUT: async (req) => {
    requireSuper(await getUser(req))
    const config = body(req).config
    if (!config || !Array.isArray(config.timeSlots) || !config.timeSlots.length) throw new HttpError(400, 'Add at least one time slot')
    if (!Array.isArray(config.branches) || !config.branches.every((b) => b.id && b.name && typeof b.lat === 'number')) {
      throw new HttpError(400, 'Branch list is invalid')
    }
    Object.assign(config, withControlDefaults(config))
    const controls = controlProblems(config)
    if (controls.length) throw new HttpError(400, controls[0])
    const { home, pages, banner } = (await readConfig()).config
    return { ok: true, updatedAt: await writeConfig({ ...config, home, pages, banner }) }
  },
})
