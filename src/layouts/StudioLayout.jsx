// The App Studio frame: menu on the left, the App builder or App settings on the right.
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutTemplate, SlidersHorizontal, Smartphone, Menu, X, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isTabShown } from '../config/hiddenFeatures'
import { useHasUnsaved } from '../lib/unsaved'

export const NAV = [
  { to: '/', icon: LayoutTemplate, label: 'App builder', hint: 'Home and other app pages' },
  { to: '/settings', icon: SlidersHorizontal, label: 'App settings', hint: isTabShown('ordering') ? 'Ordering, menu, texts, support' : 'Menu, texts, support' },
]

// Jump straight to a settings tab.
const SETTINGS_TABS = [
  ['ordering', 'Ordering'], ['menu', 'Menu & shortcuts'], ['collections', 'Collections'], ['product', 'Product & cart'],
  ['texts', 'Texts'], ['support', 'Support & links'], ['updates', 'App updates'], ['branches', 'Branches'],
].filter(([k]) => isTabShown(k))

function IconRail() {
  const { user } = useAuth()
  const initials = (user?.name || user?.email || 'BP').slice(0, 2).toUpperCase()
  return (
    <div className="hidden w-14 shrink-0 flex-col items-center gap-1.5 rounded-full bg-ink py-3 md:flex">
      <div className="mb-3 grid size-9 place-items-center rounded-full bg-white text-ink">
        <Smartphone size={16} strokeWidth={2.2} />
      </div>
      {NAV.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          title={label}
          className={({ isActive }) => `grid size-9 place-items-center rounded-full transition ${isActive ? 'bg-lime text-ink' : 'text-neutral-500 hover:bg-white/10 hover:text-white'}`}
        >
          <Icon size={16} />
        </NavLink>
      ))}
      <div className="mt-auto grid size-9 place-items-center rounded-full bg-neutral-700 text-[11px] font-medium text-white" title={user?.email}>
        {initials}
      </div>
    </div>
  )
}

// Which pages have changes that are not published or saved yet.
const useUnsavedPages = () => ({ '/': useHasUnsaved('builder'), '/settings': useHasUnsaved('settings') })

function Sidebar({ className = 'hidden lg:flex w-60', onNavigate }) {
  const { user, signOut, demoLogin } = useAuth()
  const { pathname, hash } = useLocation()
  const unsaved = useUnsavedPages()
  // Without a valid #tab the settings page opens on its first tab.
  const currentTab = SETTINGS_TABS.some(([k]) => k === hash.slice(1)) ? hash.slice(1) : SETTINGS_TABS[0][0]
  return (
    <aside className={`${className} no-scrollbar shrink-0 flex-col gap-5 overflow-y-auto pr-1`}>
      <div className="rounded-2xl border border-black/5 bg-white p-2">
        <img src="/logo.png" alt="Black Petals flowers shop" className="h-14 w-auto object-contain" />
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="eyebrow mb-1 px-2.5">App Studio</div>
        {NAV.map(({ to, label, hint, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition ${isActive ? 'border border-black/5 bg-white shadow-sm' : 'text-neutral-600 hover:bg-white/60'}`
            }
          >
            <Icon size={15} className="mt-0.5 text-neutral-500" />
            <span>
              <span className="block text-[13px] font-medium">{label}</span>
              {unsaved[to] ? <span className="block text-[11px] font-medium text-amber-700">Unsaved changes</span> : <span className="block text-[11px] text-neutral-400">{hint}</span>}
            </span>
          </NavLink>
        ))}
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="eyebrow mb-1 px-2.5">Settings</div>
        {SETTINGS_TABS.map(([k, l]) => {
          const active = pathname === '/settings' && currentTab === k
          return (
            <NavLink
              key={k}
              to={`/settings#${k}`}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 px-2.5 py-1.5 text-[13px] ${active ? 'font-medium text-ink' : 'text-neutral-600 hover:text-ink'}`}
            >
              <span className={`size-1.5 rounded-full ${active ? 'bg-lime-deep' : 'bg-neutral-300'}`} />
              {l}
            </NavLink>
          )
        })}
      </div>

      <div className="mt-auto flex flex-col gap-1 px-2.5">
        <div className="truncate text-[11px] text-neutral-400">{demoLogin ? 'Demo mode · logins not set up' : user?.email}</div>
        {!demoLogin && (
          <button onClick={signOut} className="flex items-center gap-2 py-1.5 text-[12px] text-neutral-400 hover:text-ink">
            <LogOut size={13} /> Sign out
          </button>
        )}
      </div>
    </aside>
  )
}

export default function StudioLayout() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const unsaved = useUnsavedPages()
  const anyUnsaved = unsaved['/'] || unsaved['/settings']

  // Changing pages keeps unsaved changes, so only leaving the site asks.
  useEffect(() => {
    if (!anyUnsaved) return
    const h = (e) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [anyUnsaved])

  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <div className="min-h-screen sm:p-3 md:p-5">
      <div className="flex min-h-screen gap-4 bg-panel p-3 sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[28px] sm:border sm:border-white sm:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] md:min-h-[calc(100vh-2.5rem)]">
        <IconRail />
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* phone / tablet top bar */}
          <div className="sticky top-0 z-30 -mx-3 -mt-3 mb-3 flex items-center justify-between border-b border-black/5 bg-panel/90 px-3 py-2 backdrop-blur lg:hidden">
            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-black/5 bg-white px-2 py-0.5">
                <img src="/logo.png" alt="Black Petals flowers shop" className="h-9 w-auto object-contain" />
              </div>
              <span className="eyebrow">App Studio</span>
            </div>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="grid size-9 place-items-center rounded-full bg-ink text-white">
              <Menu size={16} />
            </button>
          </div>

          <main className="min-w-0 flex-1 pb-20 md:pb-2">
            <Outlet />
          </main>
        </div>
      </div>

      {/* drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute inset-y-0 left-0 flex w-[82%] max-w-[300px] flex-col bg-panel p-3 shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full border border-black/5 bg-white">
            <X size={15} />
          </button>
          <Sidebar className="flex w-full flex-1" onNavigate={() => setOpen(false)} />
        </div>
      </div>

      {/* bottom tab bar (phones) */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-full bg-ink p-1.5 shadow-xl md:hidden">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `flex h-10 flex-1 items-center justify-center gap-2 rounded-full text-[12px] transition ${isActive ? 'bg-lime font-medium text-ink' : 'text-neutral-400'}`}
          >
            <Icon size={16} /> {label}
            {unsaved[to] && <span className="size-1.5 rounded-full bg-amber-500" title="Unsaved changes" />}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
