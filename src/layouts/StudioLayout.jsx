// The App Studio frame: one menu on the left with everything that can be changed, the editor on the right.
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { FilePlus2, FileText, Home, LayoutList, LogOut, Menu, Package, ShoppingCart, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PAGES_TITLE, SETTINGS_GROUPS, pagePath, pagesOf, settingFor } from '../config/menu'
import { useLayoutEdits, useSettingsEdits } from '../lib/edits'
import { useHasUnsaved } from '../lib/unsaved'
import { makePage } from '../shared/pages'

const PAGE_ICONS = { home: Home, category: LayoutList, product: Package, cart: ShoppingCart }

function Group({ title, children }) {
  return (
    <div className="flex shrink-0 flex-col gap-0.5">
      <h2 className="px-2.5 pb-1 text-[12px] font-semibold text-ink">{title}</h2>
      {children}
    </div>
  )
}

const itemClass = (active) =>
  `flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left text-[13px] transition ${active ? 'border-black/5 bg-white font-medium text-ink shadow-sm' : 'border-transparent text-neutral-600 hover:bg-white/60 hover:text-ink'}`

function Item({ to, icon: Icon, label, active, changed, onClick }) {
  return (
    <Link to={to} onClick={onClick} aria-current={active ? 'page' : undefined} className={itemClass(active)}>
      <Icon size={15} className="shrink-0 text-neutral-500" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {changed && <span role="img" aria-label="Changed, not published yet" title="Changed, not published yet" className="size-2 shrink-0 rounded-full bg-amber-500" />}
    </Link>
  )
}

function Sidebar({ className, onNavigate }) {
  const { user, signOut, demoLogin } = useAuth()
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const { value: layout, set: setLayout, changed: changedPages } = useLayoutEdits()
  const { changed: changedSettings } = useSettingsEdits()
  const setting = pathname === '/settings' ? settingFor(hash) : null

  const addPage = () => {
    const p = makePage('New page')
    setLayout((l) => ({ ...l, pages: { ...l.pages, custom: [...l.pages.custom, p] } }))
    navigate(pagePath(p.id))
    onNavigate?.()
  }

  return (
    <aside className={`${className} shrink-0 flex-col gap-4 overflow-y-auto pr-1`}>
      <div className="shrink-0 rounded-2xl border border-black/5 bg-white p-2">
        <img src="/logo.png" alt="Black Petals flowers shop" className="h-14 w-auto object-contain" />
      </div>

      <nav aria-label="App Studio" className="flex flex-col gap-4">
        <Group title={PAGES_TITLE}>
          {layout && pagesOf(layout).map((p) => (
            <Item key={p.id} to={pagePath(p.id)} icon={PAGE_ICONS[p.id] ?? FileText} label={p.label} active={pathname === pagePath(p.id)} changed={changedPages.some((c) => c.id === p.id)} onClick={onNavigate} />
          ))}
          <button type="button" disabled={!layout} onClick={addPage} className={itemClass(false)}>
            <FilePlus2 size={15} className="shrink-0 text-neutral-500" /> Add a new page
          </button>
        </Group>
        {SETTINGS_GROUPS.map((g) => (
          <Group key={g.title} title={g.title}>
            {g.items.map((s) => (
              <Item key={s.key} to={`/settings#${s.key}`} icon={s.icon} label={s.label} active={setting?.key === s.key} changed={changedSettings.some((c) => c.key === s.key)} onClick={onNavigate} />
            ))}
          </Group>
        ))}
      </nav>

      <div className="mt-auto flex shrink-0 flex-col gap-1 px-2.5">
        <div className="truncate text-[11px] text-neutral-500">{demoLogin ? 'Demo mode · logins not set up' : user?.email}</div>
        {!demoLogin && (
          <button onClick={signOut} className="flex items-center gap-2 py-1.5 text-[12px] text-neutral-500 hover:text-ink">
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
  const unsavedPages = useHasUnsaved('builder')
  const unsavedSettings = useHasUnsaved('settings')
  const anyUnsaved = unsavedPages || unsavedSettings

  // Changing pages keeps unsaved changes, so only leaving the site asks.
  useEffect(() => {
    if (!anyUnsaved) return
    const h = (e) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [anyUnsaved])

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <div className="min-h-screen sm:p-3 md:p-5">
      <div className="flex min-h-screen gap-4 bg-panel p-3 sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[28px] sm:border sm:border-white sm:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] md:min-h-[calc(100vh-2.5rem)]">
        {/* Stays in view while the page scrolls. */}
        <Sidebar className="sticky top-8 hidden h-[calc(100vh-4rem)] w-60 self-start lg:flex" />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* phone / tablet top bar */}
          <div className="sticky top-0 z-30 -mx-3 -mt-3 mb-3 flex items-center justify-between border-b border-black/5 bg-panel/90 px-3 py-2 backdrop-blur lg:hidden">
            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-black/5 bg-white px-2 py-0.5">
                <img src="/logo.png" alt="Black Petals flowers shop" className="h-9 w-auto object-contain" />
              </div>
              <span className="eyebrow">App Studio</span>
            </div>
            <button onClick={() => setOpen(true)} className="flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-medium text-white">
              <Menu size={16} /> Menu
              {anyUnsaved && <span role="img" aria-label="Changes not published yet" className="size-2 rounded-full bg-amber-500" />}
            </button>
          </div>

          <main className="min-w-0 flex-1 pb-2">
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
    </div>
  )
}
