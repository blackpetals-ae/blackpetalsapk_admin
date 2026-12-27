import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import StudioLayout from './layouts/StudioLayout'
import Builder from './pages/Builder'
import Settings from './pages/Settings'
import Login from './pages/Login'
import { useAuth } from './context/AuthContext'

export default function App() {
  const { loading, user, signOut } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center text-[13px] text-neutral-400">Loading…</div>
  if (!user) return <Login />

  // Changing the live app is for the super admin only.
  if (user.role !== 'super_admin') {
    return (
      <div className="grid min-h-screen place-items-center p-4">
        <div className="card flex max-w-sm flex-col gap-3 p-6 text-center">
          <img src="/logo.png" alt="Black Petals flowers shop" className="h-14 w-auto self-center object-contain" />
          <h1 className="text-[18px] font-medium">No access to App Studio</h1>
          <p className="text-[13px] text-neutral-500">Only the super admin can change the Black Petals app.</p>
          <button onClick={signOut} className="rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-white">Sign out</button>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<StudioLayout />}>
          <Route path="/" element={<Builder />} />
          <Route path="/pages/:page" element={<Builder />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
