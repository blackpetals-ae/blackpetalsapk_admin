// GET /api/reviews?place=<Google place id>&lang=en|ar: a shop's 4 and 5 star Google reviews.
// The app calls this without a login, so it only answers for shops on a published page.
// Super admins can also look at a shop before publishing it.
import { handler } from './_lib/http.js'
import { HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'
import { goodReviews } from './_lib/google.js'
import { readConfig } from './_lib/store.js'
import { isPlaceId } from '../src/shared/reviews.js'

const RECHECK_MS = 60_000
let published = { places: new Set(), at: 0 }

async function isPublished(place) {
  if (Date.now() - published.at > RECHECK_MS) {
    const { home, pages } = (await readConfig()).config
    const all = [home, ...Object.values(pages).flat()].flatMap((p) => p.sections)
    published = { places: new Set(all.filter((s) => s.type === 'reviews' && s.enabled).map((s) => s.placeId)), at: Date.now() }
  }
  return published.places.has(place)
}

export default handler({
  GET: async (req) => {
    const { place, lang } = req.query
    if (!isPlaceId(place)) throw new HttpError(400, 'Choose a shop')
    if (req.headers.authorization) requireSuper(await getUser(req))
    else if (!(await isPublished(place))) throw new HttpError(404, 'This shop is not in the app')
    return goodReviews(place, lang === 'ar' ? 'ar' : 'en')
  },
})
