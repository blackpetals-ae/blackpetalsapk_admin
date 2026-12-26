// Small wrapper so every endpoint handles errors and methods the same way.
import { HttpError } from './shopify.js'

export function handler(methods) {
  return async (req, res) => {
    const fn = methods[req.method]
    if (!fn) return res.status(405).json({ error: 'Method not allowed' })
    try {
      const out = await fn(req, res)
      if (!res.headersSent) res.status(200).json(out ?? { ok: true })
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500
      if (status === 500) console.error(e)
      res.status(status).json({ error: e.message || 'Something went wrong', notConfigured: status === 503 })
    }
  }
}

export const body = (req) => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {})
