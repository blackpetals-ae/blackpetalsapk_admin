// What the browser needs before anyone signs in: where to log in. Both values are public by design.
import { handler } from './_lib/http.js'

// The secret Supabase key must never reach the browser, even if it is pasted in the wrong box.
function isSecretKey(key) {
  if (key.startsWith('sb_secret_')) return true
  try {
    return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'
  } catch {
    return false
  }
}

export default handler({
  GET: async () => {
    const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim()
    const supabaseKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim()
    if (isSecretKey(supabaseKey) || (supabaseKey && supabaseKey === process.env.SUPABASE_SERVICE_ROLE_KEY)) {
      console.error('VITE_SUPABASE_ANON_KEY holds the secret key. Replace it with the anon key.')
      return { supabaseUrl: '', supabaseKey: '' }
    }
    return { supabaseUrl, supabaseKey }
  },
})
