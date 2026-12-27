// Google Places API (New) client, server only. The key stays in the Worker's secrets.
// Google doesn't allow its reviews to be stored, so nothing here is cached.
import { HttpError } from './shopify.js'
import { MIN_RATING } from '../../src/shared/reviews.js'

export async function places(path, fields, body) {
  const key = (process.env.GOOGLE_MAPS_API_KEY || '').trim()
  if (!key) throw new HttpError(503, 'Google is not connected yet. Add GOOGLE_MAPS_API_KEY to the variables and secrets in Cloudflare.')
  const res = await fetch(`https://places.googleapis.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': fields },
    body: body ? JSON.stringify(body) : undefined,
  })
  const j = await res.json().catch(() => ({}))
  if (!res.ok) throw new HttpError(502, `Google said: ${j.error?.message || res.status}`)
  return j
}

// Google gives at most 5 reviews of a place, the most relevant first.
export async function goodReviews(placeId, language) {
  const p = await places(`places/${placeId}?languageCode=${language}`, 'displayName,rating,userRatingCount,googleMapsUri,reviews')
  return {
    name: p.displayName?.text ?? '',
    rating: p.rating ?? 0,
    count: p.userRatingCount ?? 0,
    url: p.googleMapsUri ?? '',
    reviews: (p.reviews ?? [])
      .filter((r) => r.rating >= MIN_RATING)
      .map((r) => ({
        id: r.name,
        rating: r.rating,
        text: r.text?.text ?? '',
        translated: !!r.text && !!r.originalText && r.text.languageCode !== r.originalText.languageCode,
        when: r.relativePublishTimeDescription ?? '',
        author: r.authorAttribution?.displayName ?? '',
        photo: r.authorAttribution?.photoUri ?? '',
        authorUrl: r.authorAttribution?.uri ?? '',
        url: r.googleMapsUri ?? '',
      })),
  }
}
