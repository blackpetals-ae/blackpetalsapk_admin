import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Portal logins. null until Supabase is configured → the portal runs in demo mode.
export const supabase = url && key && !url.includes('your-project') ? createClient(url, key) : null
