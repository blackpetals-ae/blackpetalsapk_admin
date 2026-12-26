// Calls the portal server (/api/*) with the signed-in user's token.
import { supabase } from './supabase'

export class ApiError extends Error {
  constructor(status, message, notConfigured) {
    super(message)
    this.status = status
    this.notConfigured = notConfigured
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (supabase) {
    const { data } = await supabase.auth.getSession()
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`
  }
  const res = await fetch(`/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const j = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, j.error || `Request failed (${res.status})`, j.notConfigured || res.status === 503)
  return j
}
