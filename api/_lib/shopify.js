// Shopify Admin API client (server only).
// Uses the Dev Dashboard app's Client ID + secret to get a short-lived access token
// (client credentials grant), cached until shortly before it expires.

const shop = () => process.env.SHOPIFY_STORE_DOMAIN
const version = () => process.env.SHOPIFY_API_VERSION || '2025-10'

export const shopifyConfigured = () =>
  !!(shop() && !shop().includes('your-store') && process.env.SHOPIFY_CLIENT_ID && process.env.SHOPIFY_CLIENT_SECRET)

let cached = { token: null, expiresAt: 0 }

async function accessToken() {
  if (cached.token && Date.now() < cached.expiresAt) return cached.token
  const res = await fetch(`https://${shop()}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: process.env.SHOPIFY_CLIENT_ID,
      client_secret: process.env.SHOPIFY_CLIENT_SECRET,
    }),
  })
  const j = await res.json().catch(() => ({}))
  if (!res.ok || !j.access_token) {
    throw new HttpError(502, `Shopify login failed (${res.status}): ${j.error_description || j.error || 'check the Client ID/secret and that the app is installed on the store'}`)
  }
  const ttl = (j.expires_in ?? 86399) * 1000
  cached = { token: j.access_token, expiresAt: Date.now() + ttl - 5 * 60_000 }
  return cached.token
}

export async function admin(query, variables = {}) {
  if (!shopifyConfigured()) throw new HttpError(503, 'Shopify is not connected yet')
  const token = await accessToken()
  const res = await fetch(`https://${shop()}/admin/api/${version()}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  })
  if (res.status === 401) cached = { token: null, expiresAt: 0 }
  const j = await res.json().catch(() => ({}))
  if (!res.ok || j.errors) {
    const msg = Array.isArray(j.errors) ? j.errors.map((e) => e.message).join('; ') : JSON.stringify(j.errors ?? res.statusText)
    throw new HttpError(502, `Shopify error: ${msg}`)
  }
  return j.data
}

// Throw if a mutation returned userErrors.
export function check(payload) {
  const errs = payload?.userErrors ?? []
  if (errs.length) throw new HttpError(400, errs.map((e) => e.message).join('; '))
  return payload
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
