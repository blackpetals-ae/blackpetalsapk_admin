import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { api } from '../lib/api'

// Signed-in portal user + role. Without Supabase configured, the portal runs as a
// local "demo" super admin so it can be developed before logins exist.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, session: null, user: null, connected: null, error: '' })

  const loadMe = async () => {
    try {
      const me = await api('me')
      setState((s) => ({ ...s, loading: false, user: me.user, connected: me.connected, error: '' }))
    } catch (e) {
      setState((s) => ({ ...s, loading: false, user: null, error: e.status === 401 ? '' : e.message }))
    }
  }

  useEffect(() => {
    if (!supabase) {
      // Demo mode: the local server treats this computer as super admin.
      api('me')
        .then((me) => setState({ loading: false, session: null, user: me.user, connected: me.connected, error: '' }))
        .catch(() =>
          setState({ loading: false, session: null, user: { role: 'super_admin', email: 'demo', demo: true }, connected: { shopify: false, supabase: false }, error: '' }),
        )
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setState((s) => ({ ...s, session: data.session }))
      if (data.session) loadMe()
      else setState((s) => ({ ...s, loading: false }))
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setState((s) => ({ ...s, session }))
      if (session) loadMe()
      else setState((s) => ({ ...s, user: null, loading: false }))
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }
  const signOut = async () => {
    if (supabase) await supabase.auth.signOut()
  }

  return <AuthContext.Provider value={{ ...state, signIn, signOut, demoLogin: !supabase }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
