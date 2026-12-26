// Form pieces shared by the App builder and App settings editors.
import { createContext, useContext } from 'react'
import { Field } from './Field'
import { APP_SCREENS, LINK_TYPES } from '../shared/homeLayout'
import { Plus } from 'lucide-react'

// The pages made in the App builder, so every link can open one.
export const AppPages = createContext([])

export function LinkInput({ value = { type: 'none' }, onChange, collections }) {
  const pages = useContext(AppPages)
  return (
    <div className="sm:col-span-2"><Field label="When tapped, open">
      <div className="flex gap-1.5">
        <select className="input w-[130px] shrink-0" value={value.type} onChange={(e) => {
          const type = e.target.value
          onChange(
            type === 'none' || type === 'support' ? { type }
              : type === 'url' ? { type, value: 'https://' }
              : { type, value: type === 'screen' ? APP_SCREENS[0].value : (type === 'page' ? pages[0]?.id : collections[0]?.handle) ?? '' },
          )
        }}>
          {LINK_TYPES.filter(([v]) => v !== 'page' || pages.length || value.type === 'page').map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {value.type === 'collection' && (
          <select className="input min-w-0 flex-1" value={value.value} onChange={(e) => onChange({ ...value, value: e.target.value })}>
            {!collections.some((c) => c.handle === value.value) && <option value={value.value}>{value.value || 'Choose…'}</option>}
            {collections.map((c) => <option key={c.handle} value={c.handle}>{c.title}</option>)}
          </select>
        )}
        {value.type === 'screen' && (
          <select className="input min-w-0 flex-1" value={value.value} onChange={(e) => onChange({ ...value, value: e.target.value })}>
            {APP_SCREENS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        )}
        {value.type === 'page' && (
          <select className="input min-w-0 flex-1" value={value.value} onChange={(e) => onChange({ ...value, value: e.target.value })}>
            {!pages.some((p) => p.id === value.value) && <option value={value.value}>Page was deleted, choose another…</option>}
            {pages.map((p) => <option key={p.id} value={p.id}>{p.title || 'Untitled page'}</option>)}
          </select>
        )}
        {value.type === 'url' && (
          <input className="input min-w-0 flex-1" value={value.value} onChange={(e) => onChange({ ...value, value: e.target.value.trim() })} placeholder="https://blackpetals.ae/…" />
        )}
        {value.type === 'support' && <span className="self-center text-[11px] text-neutral-500">Opens WhatsApp, or calls / emails if no WhatsApp is set</span>}
      </div>
    </Field></div>
  )
}

export function IconBtn({ children, danger, ...p }) {
  return (
    <button type="button" {...p} onClick={(e) => { e.stopPropagation(); p.onClick?.(e) }} className={`grid size-7 shrink-0 place-items-center rounded-md hover:bg-white disabled:opacity-25 disabled:hover:bg-transparent ${danger ? 'text-rose-600' : 'text-neutral-500'}`}>
      {children}
    </button>
  )
}

export function AddButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/15 bg-white px-4 py-2 text-[12px] text-neutral-600 hover:border-black/30 hover:text-ink">
      <Plus size={13} /> {children}
    </button>
  )
}
