import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn, error: authError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Wrong email or password.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="card flex w-full max-w-sm flex-col gap-4 p-6">
        <img src="/logo.png" alt="Black Petals flowers shop" className="h-16 w-auto self-start object-contain" />
        <div>
          <h1 className="text-[22px] font-medium tracking-tight">App Studio</h1>
          <p className="text-[12px] text-neutral-400">Edit the Black Petals app. Super admin login required.</p>
        </div>
        <label className="flex flex-col gap-1 text-[12px] text-neutral-500">
          Email
          <input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-neutral-500">
          Password
          <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </label>
        {(error || authError) && <p className="text-[12px] text-rose-600">{error || authError}</p>}
        <button disabled={busy} className="rounded-full bg-ink py-2.5 text-[13px] font-medium text-white disabled:opacity-50">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
