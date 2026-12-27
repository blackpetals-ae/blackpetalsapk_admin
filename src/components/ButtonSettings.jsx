// The Buttons section: size, colour and shape of the app's main buttons, each with a picture at phone size.
import { ArrowRight, Bell, CirclePlus, Heart, Languages, Menu, Mic, Plus, Search, Share2, ShoppingBag, ShoppingCart, SlidersHorizontal, ArrowLeft, RotateCcw } from 'lucide-react'
import Toggle from './Toggle'
import { APP_RED, BUTTONS, BUTTON_MIN, SHAPES, drawButton, isStandard, standardButton, tooLightOnWhite } from '../shared/buttons'

const COLOURS = [['', 'App red', APP_RED], ['#111113', 'Black'], ['#be185d', 'Pink'], ['#7e22ce', 'Purple'], ['#0284c7', 'Blue'], ['#15803d', 'Green'], ['#c2410c', 'Orange']]

export default function ButtonSettings({ cfg, set }) {
  return BUTTONS.map((def) => (
    <ButtonCard key={def.key} def={def} button={cfg.buttons[def.key]} onChange={(b) => set('buttons', { [def.key]: b })} />
  ))
}

function ButtonCard({ def, button, onChange }) {
  const patch = (p) => onChange({ ...button, ...p })
  const Picture = PICTURES[def.key]
  const custom = button.color && !COLOURS.some(([c]) => c === button.color)
  return (
    <section aria-label={def.label} className="card grid min-w-0 gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-medium">{def.label}</h2>
            <p className="text-[12px] text-neutral-500">{def.where}</p>
          </div>
          {!isStandard(button) && (
            <button type="button" onClick={() => onChange(standardButton())} className="flex shrink-0 items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-[12px] text-neutral-600 hover:text-ink">
              <RotateCcw size={12} /> Reset
            </button>
          )}
        </div>

        <label className="flex flex-col gap-1.5 text-[12px] text-neutral-500">
          <span className="flex justify-between">Size <span className="num text-ink">{button.size}%</span></span>
          <input type="range" min={BUTTON_MIN} max={def.max} step={5} value={button.size} onChange={(e) => patch({ size: Number(e.target.value) })} className="w-full accent-ink" />
          <span className="flex justify-between text-[11px]"><span>Smaller</span><span>Bigger</span></span>
        </label>

        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div role="group" aria-label="Shape" className="flex flex-col gap-1.5 text-[12px] text-neutral-500">
            Shape
            <div className="flex gap-1 rounded-lg bg-panel p-1">
              {SHAPES.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={button.shape === value} onClick={() => patch({ shape: value })} className={`rounded-md px-2.5 py-1.5 text-[12px] ${button.shape === value ? 'bg-white font-medium text-ink shadow-sm' : 'text-neutral-600 hover:text-ink'}`}>{label}</button>
              ))}
            </div>
          </div>
          {def.colorName && (
            <div role="group" aria-label={def.colorName} className="flex flex-col gap-1.5 text-[12px] text-neutral-500">
              {def.colorName}
              <div className="flex flex-wrap items-center gap-1.5 py-1">
                {COLOURS.map(([value, name, shown = value]) => (
                  <button key={name} type="button" title={name} aria-label={name} aria-pressed={button.color === value} onClick={() => patch({ color: value })} className={`size-7 rounded-full border-2 border-white ${button.color === value ? 'ring-2 ring-ink' : 'shadow-sm'}`} style={{ background: shown }} />
                ))}
                <label title="Any other colour" className={`relative flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white pl-1 pr-2.5 text-[12px] text-neutral-600 focus-within:ring-2 focus-within:ring-ink ${custom ? 'ring-2 ring-ink' : ''}`}>
                  <span className="size-5 rounded-full border border-black/10" style={{ background: custom ? button.color : 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }} />
                  Other
                  <input type="color" aria-label={`Other ${def.colorName.toLowerCase()}`} value={button.color || APP_RED} onChange={(e) => patch({ color: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
                </label>
              </div>
            </div>
          )}
          {def.canHideLabel && (
            <div className="flex items-end pb-2"><Toggle checked={button.label} onChange={(label) => patch({ label })} label="Show the word “Filter”" /></div>
          )}
        </div>
        {def.onWhite && tooLightOnWhite(button.color) && <p className="text-[12px] text-amber-800">This colour is very light. Customers may not see it on the white background.</p>}
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[12px] text-neutral-500">How it looks on a phone</span>
        <div className="grid min-h-[112px] flex-1 place-items-center overflow-hidden rounded-xl border border-black/5 bg-[#fafafa] p-3"><Picture {...drawButton(button)} /></div>
      </div>
    </section>
  )
}

const center = 'grid shrink-0 place-items-center'
const box = (d, size, round, background = d.fill) => ({ width: d.px(size), height: d.px(size), borderRadius: d.radius(round), background, color: d.ink })

// Measurements are the app's own, on a phone 375 points wide.
const PICTURES = {
  homeFilter: (d) => (
    <div className="flex w-full items-center gap-3">
      <div className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-4 text-[15px] text-neutral-400 shadow-sm"><Search size={22} color={APP_RED} /><span className="min-w-0 flex-1 truncate">Search flowers...</span><Mic size={22} color={APP_RED} /></div>
      <span className={center} style={box(d, 44, 22)}><SlidersHorizontal size={d.px(18)} /></span>
    </div>
  ),
  listFilter: (d) => (
    <span className="flex items-center gap-1.5 font-bold" style={{ background: d.fill, color: d.ink, borderRadius: d.radius(22), padding: d.label ? `${d.px(10)}px ${d.px(14)}px` : d.px(11), fontSize: d.px(13) }}>
      <SlidersHorizontal size={d.px(d.label ? 16 : 20)} />{d.label && 'Filter'}
    </span>
  ),
  header: (d) => {
    const white = { ...box(d, 40, 20, '#fff'), color: d.fill }
    return (
      <div className="flex w-full items-center justify-between">
        <span className={`${center} shadow-sm`} style={white}><Menu size={d.px(22)} /></span>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 bg-white font-bold shadow-sm" style={{ color: d.fill, borderRadius: d.radius(20), padding: `${d.px(6)}px ${d.px(12)}px`, fontSize: d.px(12) }}>EN <Languages size={d.px(15)} /></span>
          <span className={`${center} shadow-sm`} style={white}><Bell size={d.px(20)} /></span>
          <span className={`${center} shadow-sm`} style={white}><ShoppingCart size={d.px(20)} /></span>
        </div>
      </div>
    )
  },
  custom: (d) => (
    <div className="flex flex-col items-center gap-1">
      <span className={`${center} border-4 border-[#fafafa] shadow-md`} style={box(d, 72, 36)}><CirclePlus size={d.px(32)} /></span>
      <span className="text-[10px] font-bold uppercase" style={{ color: APP_RED }}>Custom</span>
    </div>
  ),
  quickAdd: (d) => (
    <div className="relative h-24 w-[163px] rounded-2xl bg-gradient-to-b from-[#f6d9df] to-neutral-600">
      <span className="absolute bottom-3 left-3 text-[12px] font-bold leading-tight text-white">Red Roses<br /><span className="font-normal">AED 149</span></span>
      <span className={`${center} absolute bottom-3 right-3 shadow-md`} style={box(d, 40, 20)}><Plus size={d.px(22)} /></span>
    </div>
  ),
  photo: (d) => {
    const glass = { ...box(d, 40, 20, 'rgba(255,255,255,0.2)'), color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }
    return (
      <div className="flex h-24 w-full items-start justify-between rounded-xl bg-gradient-to-b from-neutral-500 to-[#f6d9df] p-3">
        <span className={center} style={glass}><ArrowLeft size={d.px(20)} /></span>
        <span className="flex gap-2"><span className={center} style={glass}><Share2 size={d.px(20)} /></span><span className={center} style={glass}><Heart size={d.px(20)} /></span></span>
      </div>
    )
  },
  buy: (d) => {
    const shape = { borderRadius: d.radius(24), padding: `${d.px(16)}px 0`, fontSize: d.px(14), lineHeight: 1.2 }
    return (
      <div className="flex w-full gap-4 font-bold">
        <span className="flex-[0.4] whitespace-nowrap border-2 text-center" style={{ ...shape, borderColor: d.fill, color: d.fill }}>Buy Now</span>
        <span className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap" style={{ ...shape, background: d.fill, color: d.ink }}><ShoppingBag size={d.px(18)} /> Add to Cart</span>
      </div>
    )
  },
  checkout: (d) => (
    <div className="flex w-full items-center gap-4">
      <span className="shrink-0"><span className="block text-[10px] font-bold tracking-widest text-neutral-500">TOTAL PAY</span><span className="text-[18px] font-bold" style={{ color: APP_RED }}>AED 149</span></span>
      <span className="flex min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap font-bold" style={{ height: d.px(56), borderRadius: d.radius(28), background: d.fill, color: d.ink, fontSize: d.px(14) }}>Proceed to Checkout <ArrowRight size={d.px(18)} className="shrink-0" /></span>
    </div>
  ),
}
