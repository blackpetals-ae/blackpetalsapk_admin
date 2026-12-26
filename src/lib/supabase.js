import { createClient } from '@supabase/supabase-js'

// Portal logins. null until Supabase is configured → the portal runs in demo mode.
export let supabase = null

// Runs once before the page is drawn. The server hands over the public login settings, so they are
// set in one place (Cloudflare, or .env on this computer) and need no rebuild when they change.
export async function connectSupabase() {
  const res = await fetch('/api/public')
  if (!res.ok) throw new Error(`Could not load the login settings (${res.status})`)
  const { supabaseUrl: url, supabaseKey: key } = await res.json()
  if (url && key && !url.includes('your-project')) supabase = createClient(url, key)
}
