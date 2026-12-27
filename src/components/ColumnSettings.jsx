// The Collections per row section: how many collections the app's collection screens show side by side.
import { COLLECTION_SCREENS, COLUMN_CHOICES, columnsOf } from '../shared/columns'
import CollectionGrid from './CollectionGrid'

const PICTURE = 240

export default function ColumnSettings({ cfg, set, collections }) {
  const { columns, nameOverrides, occasionGroups, seasonalGroups } = cfg.collections
  const byHandle = (groups) => (groups[0]?.handles ?? []).map((h) => collections.find((c) => c.handle === h)).filter(Boolean)
  const examples = { all: collections, occasions: byHandle(occasionGroups), seasonal: byHandle(seasonalGroups) }
  return (
    <>
      {COLLECTION_SCREENS.map(({ key, label, where }) => {
        const value = columnsOf(columns?.[key], 2)
        const shown = examples[key].length >= value ? examples[key] : collections
        const items = shown.slice(0, value * 2).map((c) => ({ key: c.handle, name: nameOverrides[c.handle] ?? c.title, image: c.image }))
        return (
          <section key={key} aria-label={label} className="card grid min-w-0 gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="flex min-w-0 flex-col gap-4">
              <div>
                <h2 className="text-[14px] font-medium">{label}</h2>
                <p className="text-[12px] text-neutral-500">{where}</p>
              </div>
              <ColumnChoice value={value} onChange={(n) => set('collections', { columns: { ...columns, [key]: n } })} />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[12px] text-neutral-500">How it looks on a phone</span>
              <div className="grid place-items-center overflow-hidden rounded-xl border border-black/5 bg-[#f8f6f7] py-3">
                <div style={{ width: PICTURE }}><CollectionGrid items={items} columns={value} width={PICTURE} big={{ fontSize: 14, padding: 12 }} /></div>
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

// 2 to 6, with a warning where the pictures get small. Also used by the sections of the app pages.
export function ColumnChoice({ value, onChange }) {
  return (
    <div role="group" aria-label="Collections per row" className="flex flex-col gap-1 text-[12px] text-neutral-500">
      Collections per row
      <div className="flex max-w-[360px] gap-1 rounded-xl bg-panel p-1">
        {COLUMN_CHOICES.map((n) => (
          <button key={n} type="button" aria-pressed={value === n} onClick={() => onChange(n)} className={`num min-w-0 flex-1 rounded-lg px-2 py-1.5 ${value === n ? 'bg-white font-medium text-ink shadow-sm' : 'text-neutral-600 hover:text-ink'}`}>{n}</button>
        ))}
      </div>
      {value >= 5 && <span>Pictures and names get very small on a phone. Short names work best.</span>}
    </div>
  )
}
