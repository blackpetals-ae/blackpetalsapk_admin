// The Top of the home page section: shop name colour, search bar height and the number of the call button.
import { RotateCcw } from 'lucide-react'
import { ColourChoice } from './ButtonSettings'
import { Field } from './Field'
import { HomeHeader, SearchBar } from './builder/AppPreview'
import { drawButton, tooLightOnWhite } from '../shared/buttons'
import { HOME_TOP, SEARCH_HEIGHT } from '../shared/homeTop'

export default function HomeTopSettings({ cfg, set }) {
  const { titleColor, searchHeight } = cfg.homeTop
  return (
    <section className="card grid min-w-0 gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-[14px] font-medium">Colour of “{cfg.brand.appName}”</h2>
          <ColourChoice label="Title colour" value={titleColor} onChange={(color) => set('homeTop', { titleColor: color })} />
          {tooLightOnWhite(titleColor) && <p className="text-[12px] text-amber-800">This colour is very light. Customers may not be able to read the name.</p>}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-medium">Search bar</h2>
            {searchHeight !== HOME_TOP.searchHeight && (
              <button type="button" onClick={() => set('homeTop', { searchHeight: HOME_TOP.searchHeight })} className="flex shrink-0 items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-[12px] text-neutral-600 hover:text-ink">
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>
          <label className="flex flex-col gap-1.5 text-[12px] text-neutral-500">
            <span className="flex justify-between">Height <span className="num text-ink">{searchHeight}</span></span>
            <input type="range" min={SEARCH_HEIGHT.min} max={SEARCH_HEIGHT.max} step={2} value={searchHeight} onChange={(e) => set('homeTop', { searchHeight: Number(e.target.value) })} className="w-full accent-ink" />
            <span className="flex justify-between text-[11px]"><span>Lower</span><span>Taller</span></span>
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-[14px] font-medium">Call button</h2>
          <Field label="Number it calls">
            <input className="input num" value={cfg.support.phone} placeholder="+9715XXXXXXXX" onChange={(e) => set('support', { phone: e.target.value })} />
          </Field>
          <p className="text-[12px] text-neutral-500">This is the same phone number as in “Contact & legal links”. Leave it empty to hide the call button.</p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[12px] text-neutral-500">How it looks on a phone</span>
        <div className="mx-auto w-[276px] max-w-full overflow-hidden rounded-xl border border-black/5 bg-[#fafafa] pb-4">
          <HomeHeader config={cfg} />
          <SearchBar look={drawButton(cfg.buttons.homeFilter)} height={searchHeight} />
        </div>
      </div>
    </section>
  )
}
