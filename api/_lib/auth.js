// Who is calling? Verifies the portal user's Supabase login and loads their role/branch.
//   role: 'super_admin' (everything) | 'branch_admin' (own branch only)

import { HttpError } from './shopify.js'

const url = () => process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL
const serviceKey = () => process.env.SUPABASE_SERVICE_ROLE_KEY

export const supabaseConfigured = () => !!(url() && !url().includes('your-project') && serviceKey())

// Local development before Supabase is set up: treat the caller as super admin,
// but only inside `npm run dev` on this computer — never on Vercel or Cloudflare.
const isLocalDev = (req) => process.env.BP_LOCAL_DEV === '1' && !process.env.VERCEL && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')

export async function getUser(req) {
  if (!supabaseConfigured()) {
    if (isLocalDev(req)) return { id: 'local-dev', email: 'local@dev', role: 'super_admin', branchId: null }
    throw new HttpError(503, 'Portal logins are not set up yet')
  }
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!token) throw new HttpError(401, 'Please sign in')

  const u = await fetch(`${url()}/auth/v1/user`, {
    headers: { apikey: serviceKey(), Authorization: `Bearer ${token}` },
  })
  if (!u.ok) throw new HttpError(401, 'Your session has expired. Please sign in again.')
  const user = await u.json()

  const p = await fetch(`${url()}/rest/v1/profiles?id=eq.${user.id}&select=role,branch_id,full_name,active`, {
    headers: { apikey: serviceKey(), Authorization: `Bearer ${serviceKey()}` },
  })
  const [profile] = p.ok ? await p.json() : []
  if (!profile || profile.active === false) throw new HttpError(403, 'This account has no portal access')
  return { id: user.id, email: user.email, name: profile.full_name, role: profile.role, branchId: profile.branch_id }
}

export function requireSuper(user) {
  if (user.role !== 'super_admin') throw new HttpError(403, 'Only the super admin can do this')
}

// Branch admins can only touch their own branch.
export function canSeeBranch(user, branchId) {
  return user.role === 'super_admin' || (branchId && branchId === user.branchId)
}

export async function supabaseAdmin(path, init = {}) {
  const res = await fetch(`${url()}${path}`, {
    ...init,
    headers: {
      apikey: serviceKey(),
      Authorization: `Bearer ${serviceKey()}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })
  const text = await res.text()
  const body = text ? JSON.parse(text) : null
  if (!res.ok) throw new HttpError(res.status, body?.msg || body?.message || body?.error_description || 'Supabase request failed')
  return body
}
