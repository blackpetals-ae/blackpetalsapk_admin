// The Cloudflare Worker for App Studio: runs the same /api handlers that `npm run dev` uses.
// Cloudflare serves everything outside /api from dist (see wrangler.toml).
// Secrets come from the Worker's Settings → Variables and Secrets.
import me from '../api/me.js'
import config from '../api/config.js'
import layout from '../api/layout.js'
import collections from '../api/collections.js'
import upload from '../api/upload.js'
import discounts from '../api/discounts.js'
import places from '../api/places.js'
import reviews from '../api/reviews.js'
import publicSettings from '../api/public.js'

const ROUTES = { me, config, layout, collections, upload, discounts, places, reviews, public: publicSettings }

const json = (data, status) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

async function handleApi(request, env) {
  // Expose this deployment's variables to the shared handlers (they read process.env).
  globalThis.process ??= { env: {} }
  for (const [k, v] of Object.entries(env)) if (typeof v === 'string') process.env[k] = v

  const url = new URL(request.url)
  const route = url.pathname.replace(/^\/api\//, '').replace(/\/$/, '')
  const fn = Object.hasOwn(ROUTES, route) ? ROUTES[route] : null
  if (!fn) return json({ error: 'Not found' }, 404)

  const raw = ['GET', 'HEAD'].includes(request.method) ? '' : await request.text()
  let parsed = {}
  try {
    parsed = raw ? JSON.parse(raw) : {}
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  const req = {
    method: request.method,
    url: url.pathname + url.search,
    headers: Object.fromEntries(request.headers),
    query: Object.fromEntries(url.searchParams),
    body: parsed,
  }

  let out = { status: 200, body: null }
  const res = {
    headersSent: false,
    status(code) {
      out.status = code
      return res
    },
    json(data) {
      out.body = data
      res.headersSent = true
    },
  }

  try {
    await fn(req, res)
  } catch (e) {
    console.error(e)
    return json({ error: 'Something went wrong' }, 500)
  }
  return json(out.body ?? { ok: true }, out.status)
}

export default { fetch: handleApi }
