// Phone preview of the app's home screen, drawn from the same layout the app reads.
// It shows what customers see today: hidden sections and banners/offers outside their dates are left out.
import { useEffect, useState } from 'react'
import { Search, Mic, SlidersHorizontal, Menu, Bell, ShoppingCart, MapPin, Sparkles, Truck, Percent, CalendarDays, Snowflake, Tag, Flower2 } from 'lucide-react'
import { isLive } from '../shared/homeLayout'

const RED = '#d60407'

// A few app icons drawn with the portal's icon set; anything else shows a flower.
const ICON = { 'auto-awesome': Sparkles, 'local-shipping': Truck, percent: Percent, event: CalendarDays, 'ac-unit': Snowflake, 'local-offer': Tag }

export default function AppHomePreview({ home, quickActions = [], brand, collections = [], selectedId, onSelect }) {
  const sections = home.sections.filter((s) => s.enabled)
  return (
    <div className="mx-auto w-[290px] shrink-0 overflow-hidden rounded-[36px] border-[7px] border-ink bg-[#fafafa] shadow-xl">
      {/* app header */}
      <div className="flex items-center justify-between border-b border-[#d60407]/10 bg-[#fff5f7] px-3 pb-2 pt-4">
        <div className="flex items-center gap-2">
          <Circle><Menu size={13} color={RED} /></Circle>
          <div>
            <div className="text-[14px] font-extrabold leading-none" style={{ color: RED }}>{brand?.appName || 'Black Petals'}</div>
            <div className="mt-0.5 flex items-center gap-0.5 text-[7px] font-bold uppercase tracking-wider text-neutral-500"><MapPin size={7} />{brand?.headerLocation ?? 'Dubai, UAE'}</div>
          </div>
        </div>
        <div className="flex gap-1">
          <Circle><Bell size={12} color={RED} /></Circle>
          <Circle><ShoppingCart size={12} color={RED} /></Circle>
        </div>
      </div>

      <div className="no-scrollbar h-[540px] overflow-y-auto pb-6">
        <div className="flex gap-1.5 px-3 pt-3">
          <div className="flex flex-1 items-center gap-1.5 rounded-xl bg-white px-2 py-2 text-[10px] text-neutral-400 shadow-sm">
            <Search size={12} color={RED} /> <span className="flex-1">Search flowers...</span> <Mic size={12} color={RED} />
          </div>
          <div className="grid w-8 place-items-center rounded-xl" style={{ background: RED }}><SlidersHorizontal size={12} color="#fff" /></div>
        </div>

        {sections.length === 0 && <p className="px-4 py-16 text-center text-[11px] text-neutral-400">Every section is hidden.</p>}

        {sections.map((s) => (
          <button
            type="button"
            key={s.id}
            onClick={() => onSelect?.(s.id)}
            className={`block w-full text-left outline-none ring-inset transition ${selectedId === s.id ? 'bg-lime/15 ring-2 ring-lime-deep' : 'hover:bg-black/[0.02]'}`}
          >
            <Section s={s} collections={collections} quickActions={quickActions} />
          </button>
        ))}
      </div>
    </div>
  )
}

function Section({ s, collections, quickActions }) {
  if (s.type === 'announcement') {
    return (
      <div className="mx-3 mt-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-white" style={{ background: s.color }}>
        <Tag size={10} /> <span className="truncate">{s.text || 'Announcement'}</span>
      </div>
    )
  }
  if (s.type === 'slider') return <Slider s={s} />
  if (s.type === 'quickActions') {
    return (
      <Block title="Quick Actions">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3">
          {quickActions.filter((q) => q.enabled).map((q) => {
            const Icon = ICON[q.icon] || Flower2
            return (
              <div key={q.id} className="flex size-[76px] shrink-0 flex-col justify-between rounded-xl p-2 text-white" style={{ background: `linear-gradient(135deg, ${q.colors[0]}, ${q.colors[1]})` }}>
                <Icon size={15} />
                <div className="text-[8px] font-bold leading-tight">{q.label}{q.subtitle && <div className="font-normal opacity-80">{q.subtitle}</div>}</div>
              </div>
            )
          })}
        </div>
      </Block>
    )
  }
  if (s.type === 'categories') {
    const items =
      s.source === 'custom'
        ? s.items.map((c) => ({ key: c.id, name: c.name, sub: c.subtitle, image: c.image || collections.find((x) => x.handle === c.link?.value)?.image }))
        : collections.slice(0, 4).map((c) => ({ key: c.handle, name: c.title, sub: c.count != null ? `${c.count} Items` : '', image: c.image }))
    return (
      <Block title={s.title || 'Shop by Category'} seeAll>
        <div className="grid grid-cols-2 gap-2 px-3">
          {items.length === 0 && <Empty>No categories yet</Empty>}
          {items.map((c) => (
            <div key={c.key} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-neutral-300 bg-cover bg-center" style={c.image ? { backgroundImage: `url("${c.image}")` } : undefined}>
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-transparent to-black/80 p-2 text-white">
                <div className="truncate text-[12px] font-bold">{c.name}</div>
                {c.sub && <div className="truncate text-[7px] font-bold uppercase tracking-wider opacity-70">{c.sub}</div>}
              </div>
            </div>
          ))}
        </div>
      </Block>
    )
  }
  if (s.type === 'offers') {
    const items = s.items.filter((o) => isLive(o))
    return (
      <Block title={s.title || 'Offers for you'}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3">
          {items.length === 0 && <Empty>No offers showing today</Empty>}
          {items.map((o) => (
            <div key={o.id} className="relative flex h-[92px] w-[190px] shrink-0 overflow-hidden rounded-xl text-white" style={{ background: o.color }}>
              <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5">
                <div>
                  <div className="line-clamp-2 text-[11px] font-bold leading-tight">{o.title}</div>
                  {o.subtitle && <div className="mt-0.5 truncate text-[8px] opacity-85">{o.subtitle}</div>}
                </div>
                {o.code && <div className="w-fit rounded border border-dashed border-white/70 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-wider">{o.code}</div>}
              </div>
              {o.image && <div className="w-[70px] shrink-0 bg-cover bg-center" style={{ backgroundImage: `url("${o.image}")` }} />}
            </div>
          ))}
        </div>
      </Block>
    )
  }
  if (s.type === 'products') {
    const c = collections.find((x) => x.handle === s.collection)
    return (
      <Block title={s.title || 'Products'} seeAll>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3">
          {!c && <Empty>Choose a collection</Empty>}
          {c &&
            Array.from({ length: Math.min(4, s.limit || 4) }).map((_, i) => (
              <div key={i} className="w-[92px] shrink-0 overflow-hidden rounded-xl bg-white shadow-sm">
                <div className="h-[80px] bg-neutral-200 bg-cover bg-center" style={c.image ? { backgroundImage: `url("${c.image}")` } : undefined} />
                <div className="p-1.5">
                  <div className="h-1.5 w-16 rounded bg-neutral-200" />
                  <div className="mt-1 text-[8px] font-bold" style={{ color: RED }}>AED ···</div>
                </div>
              </div>
            ))}
        </div>
        {c && <div className="px-3 pt-1 text-[8px] text-neutral-400">Products from “{c.title}”</div>}
      </Block>
    )
  }
  return null
}

function Slider({ s }) {
  const slides = s.slides.filter((x) => isLive(x))
  const [i, setI] = useState(0)
  const n = slides.length
  useEffect(() => {
    if (!s.autoplay || n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 3500)
    return () => clearInterval(t)
  }, [s.autoplay, n])
  if (!n) return <div className="mx-3 mt-3"><Empty>No banners showing today</Empty></div>
  const slide = slides[i % n]
  return (
    <div className="px-3 pt-3">
      <div className="relative h-[150px] overflow-hidden rounded-2xl bg-neutral-300 bg-cover bg-center" style={slide.image ? { backgroundImage: `url("${slide.image}")` } : undefined}>
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-transparent to-black/70 p-3 text-white">
          {slide.badge && <span className="mb-1 w-fit rounded-full px-2 py-0.5 text-[8px] font-semibold" style={{ background: RED }}>{slide.badge}</span>}
          <div className="text-[15px] font-bold leading-tight">{slide.title}</div>
          {slide.subtitle && <div className="text-[10px] opacity-90">{slide.subtitle}</div>}
          {slide.button && <span className="mt-1.5 w-fit rounded-full bg-white px-3 py-1 text-[9px] font-semibold" style={{ color: RED }}>{slide.button}</span>}
        </div>
      </div>
      {n > 1 && (
        <div className="mt-1.5 flex justify-center gap-1">
          {slides.map((x, j) => (
            <span key={x.id} onClick={(e) => { e.stopPropagation(); setI(j) }} className="h-1.5 rounded-full transition-all" style={{ width: j === i % n ? 14 : 6, background: j === i % n ? RED : '#d4d4d4' }} />
          ))}
        </div>
      )}
    </div>
  )
}

function Block({ title, seeAll, children }) {
  return (
    <div className="pt-4">
      <div className="mb-2 flex items-center justify-between px-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: RED }} />
          <span className="text-[13px] font-extrabold text-[#1c0d15]">{title}</span>
        </div>
        {seeAll && <span className="text-[8px] font-bold uppercase tracking-wide" style={{ color: RED }}>See All</span>}
      </div>
      {children}
    </div>
  )
}

const Circle = ({ children }) => <span className="grid size-6 place-items-center rounded-full bg-white shadow-sm">{children}</span>
const Empty = ({ children }) => <div className="col-span-2 w-full rounded-xl border border-dashed border-neutral-300 py-5 text-center text-[9px] text-neutral-400">{children}</div>
