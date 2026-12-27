// GET /api/places?q=<name>: super admin finds a shop on Google Maps, to show its reviews.
import { handler } from './_lib/http.js'
import { HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'
import { places } from './_lib/google.js'

export default handler({
  GET: async (req) => {
    requireSuper(await getUser(req))
    const q = (req.query.q || '').trim().slice(0, 200)
    if (!q) throw new HttpError(400, 'Type the name of the shop')
    const found = await places('places:searchText', 'places.id,places.displayName,places.formattedAddress', { textQuery: q, regionCode: 'AE', pageSize: 10 })
    return { places: (found.places ?? []).map((p) => ({ id: p.id, name: p.displayName?.text ?? '', address: p.formattedAddress ?? '' })) }
  },
})
