// Phone preview of an app page, drawn from the same layout the app reads.
// It shows what customers see today: hidden sections and banners/offers outside their dates are left out.
// Products, prices and cart lines are samples. Sections can be dragged here too.
import { Children, useEffect, useRef, useState } from 'react'
import { DndContext, MouseSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Search, Mic, SlidersHorizontal, Menu, Bell, ShoppingCart, MapPin, Sparkles, Truck, Percent, CalendarDays, Snowflake, Tag,
  Flower2, ChevronLeft, Heart, Share2, Phone, Play, Plus, Trash2, Ticket, Star, ShoppingBag, ArrowRight, Ellipsis,
} from 'lucide-react'
import { DEFAULT_STYLE, IMAGE_SIZES, isLive, timeLeft } from '../../shared/homeLayout'
import { partOf } from '../../shared/pages'
import { drawButton } from '../../shared/buttons'
import { PRODUCT_BUTTONS_UNTIL, PRODUCT_NAME_BELOW_FROM, PRODUCT_PRICE_SIZE, addOnColumnsOf, addOnsOf, columnsOf, cornerOf, fitName, gridOf, productColumnsOf } from '../../shared/columns'
import CollectionGrid from '../CollectionGrid'

const RED = '#d60407'

// A few app icons drawn with the portal's icon set; anything else shows a flower.
const ICON = { 'auto-awesome': Sparkles, 'local-shipping': Truck, percent: Percent, event: CalendarDays, 'ac-unit': Snowflake, 'local-offer': Tag }

const TITLE_PX = { s: 11, m: 13, l: 17 }
const RADIUS = { square: 0, rounded: 12, round: 22 }
const APP_RADIUS = { square: 0, rounded: 16, round: 28 } // the app's own, for grids drawn to scale
const SCREEN = 276 // the phone's width without its frame
const styleOf = (s) => ({ ...DEFAULT_STYLE, ...s.style })
const cover = (image) => (image ? { backgroundImage: `url("${image}")` } : undefined)

const SAMPLES = ['Red Rose Hatbox', 'Pink Tulip Wrap', 'White Lily Vase', 'Sunflower Basket']
const ADD_ONS = ['Heart Balloon', 'Birthday Balloon', 'Gold Balloon', 'Star Balloon', 'Teddy Bear', 'Chocolate Box']

export default function AppPreview({ page, customPage, sections: all, config, collections = [], selectedId, onSelect, onMove }) {
  const sections = all.filter((s) => s.enabled && !(s.type === 'part' && s.part === 'addOns' && !config.product.addOnsEnabled) && !(s.type === 'part' && s.part === 'message' && !config.product.messageEnabled))
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }))
  const onDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) onMove(all.findIndex((s) => s.id === active.id), all.findIndex((s) => s.id === over.id))
  }
  const buy = drawButton(config.buttons.buy)
  const checkout = drawButton(config.buttons.checkout)
  const buyShape = { borderRadius: buy.radius(17), padding: `${buy.px(8)}px 0`, fontSize: buy.px(10) }
  return (
    <div data-testid="app-preview" className="mx-auto w-[290px] shrink-0 overflow-hidden rounded-[36px] border-[7px] border-ink bg-[#fafafa] shadow-xl">
      {page === 'home' && <HomeHeader config={config} />}
      {page !== 'home' && page !== 'product' && (
        <div className="flex items-center justify-between border-b border-black/5 bg-white px-3 pb-2.5 pt-4">
          <ChevronLeft size={16} />
          <span className="truncate text-[13px] font-bold">{customPage ? customPage.title || 'Untitled page' : page === 'cart' ? 'Shopping Cart' : 'Tulip Bouquets'}</span>
          {page === 'cart' ? <Ellipsis size={14} /> : page === 'category' ? <Search size={14} /> : <span className="w-4" />}
        </div>
      )}

      <div className="no-scrollbar h-[540px] overflow-y-auto pb-6">
        {page === 'home' && <SearchBar look={drawButton(config.buttons.homeFilter)} height={config.homeTop.searchHeight} />}
        {sections.length === 0 && <p className="px-4 py-16 text-center text-[11px] text-neutral-400">{all.length ? 'Every section is hidden.' : 'This page is empty.'}</p>}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            {sections.map((s) => (
              <Block key={s.id} s={s} locked={!!partOf(page, s)?.locked} selected={selectedId === s.id} onSelect={() => onSelect?.(s.id)}>
                {s.type === 'part' ? <Part s={s} page={page} config={config} collections={collections} /> : <Section s={s} collections={collections} quickActions={config.quickActions} />}
              </Block>
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {page === 'product' && (
        <div className="flex gap-2 border-t border-black/5 bg-white p-2.5">
          <span className="flex-1 border text-center font-bold" style={{ ...buyShape, borderColor: buy.fill, color: buy.fill }}>Buy Now</span>
          <span className="flex flex-1 items-center justify-center gap-1 font-bold" style={{ ...buyShape, background: buy.fill, color: buy.ink }}><ShoppingBag size={buy.px(10)} /> Add to Cart</span>
        </div>
      )}
      {page === 'cart' && (
        <div className="flex items-center justify-between border-t border-black/5 bg-white p-2.5">
          <span><span className="block text-[7px] font-bold text-neutral-400">TOTAL PAY</span><span className="text-[13px] font-extrabold">AED 149</span></span>
          <span className="flex items-center gap-1 px-3 font-bold" style={{ background: checkout.fill, color: checkout.ink, borderRadius: checkout.radius(17), paddingBlock: checkout.px(8), fontSize: checkout.px(10) }}>Proceed to Checkout <ArrowRight size={checkout.px(10)} /></span>
        </div>
      )}
    </div>
  )
}

// One section: click to edit it, drag to move it.
function Block({ s, locked, selected, onSelect, children }) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id: s.id, disabled: locked })
  const { background, textColor } = styleOf(s)
  const plain = s.type !== 'announcement' && s.type !== 'countdown'
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      onClick={onSelect}
      style={{ transform: CSS.Translate.toString(transform), transition, background: (plain && background) || undefined, color: (plain && textColor) || undefined }}
      className={`relative ${plain && background ? 'mt-4 pb-4' : ''} ${isDragging ? 'z-10 cursor-grabbing bg-white opacity-90 shadow-xl' : 'cursor-pointer'}`}
    >
      {children}
      <span className={`pointer-events-none absolute inset-0 ring-inset ${selected ? 'ring-2 ring-lime-deep' : 'hover:ring-1 hover:ring-black/10'}`} />
    </div>
  )
}

export function HomeHeader({ config }) {
  const { brand, homeTop, support } = config
  const look = drawButton(config.buttons.header)
  return (
    <div className="flex items-center justify-between border-b border-[#d60407]/10 bg-[#fff5f7] px-3 pb-2 pt-4">
      <div className="flex items-center gap-2">
        <Circle look={look}><Menu size={look.px(13)} color={look.fill} /></Circle>
        <div>
          <div className="text-[14px] font-extrabold leading-none" style={{ color: homeTop.titleColor || RED }}>{brand.appName}</div>
          <div className="mt-0.5 flex items-center gap-0.5 text-[7px] font-bold uppercase tracking-wider text-neutral-500"><MapPin size={7} />{brand.headerLocation}</div>
        </div>
      </div>
      <div className="flex gap-1">
        <Circle look={look}><Bell size={look.px(12)} color={look.fill} /></Circle>
        <Circle look={look}><ShoppingCart size={look.px(12)} color={look.fill} /></Circle>
        {/\d/.test(support.phone) && <Circle look={look}><Phone size={look.px(12)} color={look.fill} /></Circle>}
      </div>
    </div>
  )
}

export function SearchBar({ look, height }) {
  return (
    <div className="flex items-center gap-1.5 px-3 pt-3">
      <div className="flex flex-1 items-center gap-1.5 rounded-full bg-white px-3 text-[10px] text-neutral-400 shadow-sm" style={{ height: (height * SCREEN) / 375 }}>
        <Search size={12} color={RED} /> <span className="flex-1">Search flowers...</span> <Mic size={12} color={RED} />
      </div>
      <div className="grid shrink-0 place-items-center" style={{ width: look.px(30), height: look.px(30), borderRadius: look.radius(15), background: look.fill }}><SlidersHorizontal size={look.px(12)} color={look.ink} /></div>
    </div>
  )
}

const Flower = ({ className, size = 22, style }) => <div className={`grid place-items-center bg-[#f6d9df] ${className}`} style={style}><Flower2 size={size} color="#d6040766" /></div>

// The parts the app draws itself, with sample content.
function Part({ s, page, config, collections }) {
  const { product, store } = config
  switch (s.part) {
    case 'gallery':
      return (
        <div className="relative">
          <Flower className="h-[190px]" size={54} />
          <div className="absolute inset-x-3 top-3 flex justify-between text-white"><span className="rounded-full bg-black/25 p-1.5"><ChevronLeft size={12} /></span><span className="flex gap-1"><span className="rounded-full bg-black/25 p-1.5"><Share2 size={12} /></span><span className="rounded-full bg-black/25 p-1.5"><Heart size={12} /></span></span></div>
        </div>
      )
    case 'title':
      return (
        <div className="flex justify-between gap-2 px-4 pt-4">
          <div><div className="text-[15px] font-extrabold leading-tight">Red Rose Hatbox</div>{product.showRating && <div className="mt-1 flex items-center gap-1 text-[9px] text-neutral-500"><Star size={9} fill={RED} color={RED} /> 4.8 (0 Reviews)</div>}</div>
          <div className="text-right"><div className="whitespace-nowrap text-[14px] font-extrabold" style={{ color: RED }}>AED 149</div><div className="text-[7px] font-bold text-neutral-400">{product.shippingLabel}</div></div>
        </div>
      )
    case 'description':
      return <p className="px-4 pt-3 text-[10px] leading-relaxed text-neutral-500">The product’s own description from Shopify shows here, for example: fresh red roses arranged in a round hatbox.</p>
    case 'addOns':
      return (
        <div className="pt-4">
          <div className="mb-2 px-4 text-[11px] font-bold">{page === 'cart' ? product.cartAddOnsTitle : product.addOnsTitle}</div>
          {product.addOnsCollections.length > 1 && (
            <div className="mb-2 flex gap-1 overflow-hidden px-4">
              {product.addOnsCollections.map((h, i) => (
                <span key={h} className="shrink-0 rounded-full border border-black/10 bg-white px-2 py-0.5 text-[8px] font-semibold" style={i ? undefined : { background: RED, borderColor: RED, color: '#fff' }}>
                  {config.collections.nameOverrides[h] ?? (collections.find((c) => c.handle === h)?.title ?? h).replace(/\s+bouquets?$/i, '')}
                </span>
              ))}
            </div>
          )}
          <AddOnRow columns={addOnColumnsOf(s.columns)} side={page === 'cart' ? 16 : 24} />
        </div>
      )
    case 'message':
      return <div className="px-4 pt-4"><div className="mb-1.5 text-[11px] font-bold">PERSONAL MESSAGE</div><div className="h-14 rounded-xl border border-black/5 bg-white p-2 text-[9px] text-neutral-400">Type your message here...</div></div>
    case 'grid': {
      const columns = productColumnsOf(s.columns)
      const one = columns === 1
      const add = drawButton(config.buttons.quickAdd)
      if (columns >= PRODUCT_NAME_BELOW_FROM) return <SmallProducts columns={columns} add={add} />
      return (
        <div className={`grid gap-2 px-3 pt-3 ${one ? '' : 'grid-cols-2'}`}>
          {SAMPLES.map((n, i) => (
            <div key={n} className={`relative overflow-hidden rounded-xl ${one ? 'aspect-[4/3]' : 'aspect-[3/4]'}`}>
              <Flower className="h-full" size={34} />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-transparent from-40% to-black/70 p-2 text-white"><div className="text-[10px] font-bold">{n}</div><div className="text-[9px]">AED {149 + i * 20}</div></div>
              <span className="absolute bottom-2 right-2 grid place-items-center" style={{ width: add.px(20), height: add.px(20), borderRadius: add.radius(10), background: add.fill, color: add.ink }}><Plus size={add.px(11)} /></span>
            </div>
          ))}
        </div>
      )
    }
    case 'items':
      return (
        <div className="px-3 pt-4">
          <div className="flex gap-2 rounded-xl bg-white p-2 shadow-sm">
            <Flower className="size-14 rounded-lg" />
            <div className="flex-1"><div className="flex justify-between text-[11px] font-bold">Red Rose Hatbox <Trash2 size={10} className="text-neutral-400" /></div><div className="mt-4 flex justify-between text-[10px]"><span className="rounded-full bg-neutral-100 px-2">- &nbsp;1&nbsp; +</span><b style={{ color: RED }}>AED 149</b></div></div>
          </div>
        </div>
      )
    case 'coupon':
      if (!store.couponsEnabled) return <div className="px-3 pt-4"><Empty>Discount codes are switched off</Empty></div>
      return <div className="px-3 pt-4"><div className="mb-1.5 text-[10px] font-bold text-neutral-500">Discount code</div><div className="flex items-center gap-2 rounded-xl border border-dashed border-black/15 bg-white p-2 text-[9px] text-neutral-400"><Ticket size={12} /> <span className="flex-1">Enter discount code</span> <b style={{ color: RED }}>Apply</b></div></div>
    case 'totals':
      return (
        <div className="flex flex-col gap-1.5 px-3 pt-4 text-[10px]">
          <div className="flex justify-between text-neutral-500"><span>Subtotal</span><b>AED 149</b></div>
          <div className="flex justify-between text-neutral-500"><span>Delivery</span><b className="text-[#2D6A4F]">{store.cartDeliveryLabel}</b></div>
          <div className="flex justify-between border-t border-black/5 pt-1.5 text-[12px] font-bold"><span>Total</span><span style={{ color: RED }}>AED 149</span></div>
        </div>
      )
    default:
      return null
  }
}

// The add-ons that show before a customer swipes, to scale. `side` is the space next to the row in the app.
function AddOnRow({ columns, side }) {
  const px = (n) => (n * SCREEN) / 375
  const look = addOnsOf(375 - side * 2, columns, 1)
  return (
    <div className="flex pb-1.5" style={{ gap: px(look.gap), paddingInline: px(side) }}>
      {ADD_ONS.slice(0, columns).map((name) => {
        const { size, lines } = look.fitName(name)
        return (
          <div key={name} className="flex shrink-0 flex-col items-center bg-white text-center shadow-sm" style={{ width: px(look.width), borderRadius: px(14), padding: `${px(4)}px ${px(look.padding)}px ${px(8)}px` }}>
            <Flower className="aspect-square w-full" style={{ borderRadius: px(10) }} size={px(look.width / 3)} />
            <div className={`mt-1 w-full font-semibold leading-tight ${lines === 1 ? 'truncate' : 'line-clamp-2'}`} style={{ fontSize: px(size) }}>{name}</div>
            <div className="mb-1 font-bold" style={{ color: RED, fontSize: px(look.priceSize) }}>AED 25</div>
            <span className="mt-auto grid place-items-center rounded-full text-white" style={{ background: RED, width: px(22), height: px(22) }}><Plus size={px(13)} /></span>
          </div>
        )
      })}
    </div>
  )
}

// Three or more products in a row, to scale with the app's own cards.
function SmallProducts({ columns, add }) {
  const px = (n) => (n * SCREEN) / 375
  const { width, gap, nameReach } = gridOf(375 - 32, columns, 16, PRODUCT_NAME_BELOW_FROM)
  const round = width / 4
  const button = { width: px(round), height: px(round), right: px(width / 16) }
  return (
    <div className="flex flex-wrap pb-1.5 pt-3" style={{ columnGap: px(gap), rowGap: px(16), paddingInline: px(16) }}>
      {Array.from({ length: columns * 2 }, (_, i) => {
        const name = SAMPLES[i % SAMPLES.length]
        const { size, lines } = fitName(name, width + nameReach * 2, columns, 2)
        return (
          <div key={i} style={{ width: px(width) }}>
            <div className="relative aspect-[3/4] overflow-hidden" style={{ borderRadius: px(cornerOf(16, width)) }}>
              <Flower className="h-full" size={px(width / 3)} />
              {columns <= PRODUCT_BUTTONS_UNTIL && (
                <>
                  <span className="absolute grid place-items-center rounded-full bg-black/25 text-white" style={{ ...button, top: button.right }}><Heart size={px(round * 0.6)} /></span>
                  <span className="absolute grid place-items-center" style={{ ...button, width: add.px(button.width), height: add.px(button.width), bottom: button.right, borderRadius: add.radius(button.width / 2), background: add.fill, color: add.ink }}><Plus size={add.px(px(round * 0.6))} /></span>
                </>
              )}
            </div>
            <div className="mt-1 text-center leading-tight" style={{ marginInline: -px(nameReach) }}>
              <div className={`font-semibold ${lines === 1 ? 'truncate' : 'line-clamp-2'}`} style={{ fontSize: px(size) }}>{name}</div>
              <div className="whitespace-nowrap text-neutral-500" style={{ fontSize: px(PRODUCT_PRICE_SIZE[columns]) }}>AED {149 + i * 20}.00</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Section({ s, collections, quickActions }) {
  const look = styleOf(s)
  const radius = RADIUS[look.shape]
  if (s.type === 'announcement') {
    return (
      <div className="mx-3 mt-3 flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold" style={{ background: s.color, color: look.textColor || '#fff', borderRadius: RADIUS[look.shape] * 0.7 }}>
        <Tag size={10} /> <span className="truncate">{s.text || 'Announcement'}</span>
      </div>
    )
  }
  if (s.type === 'slider') return <Slider s={s} look={look} />
  if (s.type === 'quickActions') {
    return (
      <Titled title="Quick Actions" look={look}>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3">
          {quickActions.filter((q) => q.enabled && q.link.type !== 'none').map((q) => {
            const Icon = ICON[q.icon] || Flower2
            return (
              <div key={q.id} className="flex size-[76px] shrink-0 flex-col justify-between p-2 text-white" style={{ borderRadius: radius, background: `linear-gradient(135deg, ${q.colors[0]}, ${q.colors[1]})` }}>
                <Icon size={15} />
                <div className="text-[8px] font-bold leading-tight">{q.label}{q.subtitle && <div className="font-normal opacity-80">{q.subtitle}</div>}</div>
              </div>
            )
          })}
        </div>
      </Titled>
    )
  }
  if (s.type === 'categories') {
    const columns = columnsOf(s.columns, 2)
    const items =
      s.source === 'custom'
        ? s.items.map((c) => ({ key: c.id, name: c.name, sub: c.subtitle, image: c.image || collections.find((x) => x.handle === c.link?.value)?.image }))
        : collections.slice(0, columns * 2).map((c) => ({ key: c.handle, name: c.title, sub: c.count != null ? `${c.count} Items` : '', image: c.image }))
    return (
      <Titled title={s.title || 'Shop by Category'} look={look} seeAll>
        {items.length ? (
          <CollectionGrid items={items} columns={columns} width={SCREEN} radius={APP_RADIUS[look.shape]} textColor={look.textColor || undefined} />
        ) : (
          <div className="px-3"><Empty>No categories yet</Empty></div>
        )}
      </Titled>
    )
  }
  if (s.type === 'offers') {
    const items = s.items.filter((o) => isLive(o))
    return (
      <Titled title={s.title || 'Offers for you'} look={look}>
        <Pages empty="No offers showing today">
          {items.map((o) => (
            <div key={o.id} className="relative flex h-[92px] w-full shrink-0 snap-start overflow-hidden text-white" style={{ background: o.color, borderRadius: radius }}>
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
        </Pages>
      </Titled>
    )
  }
  if (s.type === 'products') {
    const c = collections.find((x) => x.handle === s.collection)
    return (
      <Titled title={s.title || 'Products'} look={look} seeAll>
        <Pages perPage={3} empty="Choose a collection">
          {c &&
            Array.from({ length: Math.min(c.count ?? Infinity, s.limit) }, (_, i) => (
              <div key={i} className={`w-[calc((100%-16px)/3)] shrink-0 overflow-hidden bg-white shadow-sm ${i % 3 ? '' : 'snap-start'}`} style={{ borderRadius: radius }}>
                <div className="h-[80px] bg-neutral-200 bg-cover bg-center" style={c.image ? { backgroundImage: `url("${c.image}")` } : undefined} />
                <div className="p-1.5">
                  <div className="h-1.5 w-16 rounded bg-neutral-200" />
                  <div className="mt-1 text-[8px] font-bold" style={{ color: RED }}>AED ···</div>
                </div>
              </div>
            ))}
        </Pages>
        {c && <div className="px-3 pt-1 text-[8px] text-neutral-400">Products from “{c.title}”</div>}
      </Titled>
    )
  }
  if (s.type === 'image') {
    const [, , ratio] = IMAGE_SIZES.find(([k]) => k === s.size) ?? IMAGE_SIZES[1]
    return <div className="px-3 pt-4"><div className="grid place-items-center bg-neutral-200 bg-cover bg-center text-[9px] text-neutral-400" style={{ ...cover(s.image), aspectRatio: ratio, borderRadius: radius }}>{!s.image && 'Add a picture'}</div></div>
  }
  if (s.type === 'text') {
    return (
      <div className={`flex flex-col gap-1.5 px-3 pt-4 ${s.align === 'center' ? 'items-center text-center' : 'items-start'}`}>
        {s.title && <div className="font-extrabold leading-tight" style={{ fontSize: TITLE_PX[look.titleSize] + 2, color: look.textColor || '#1c0d15' }}>{s.title}</div>}
        {s.body && <p className="whitespace-pre-line text-[10px] leading-relaxed" style={{ color: look.textColor || '#6b6b6b' }}>{s.body}</p>}
        {s.button && <span className="mt-1 rounded-full px-3 py-1.5 text-[9px] font-bold text-white" style={{ background: RED }}>{s.button}</span>}
      </div>
    )
  }
  if (s.type === 'video') {
    const player = (
      <div className="mx-3 grid aspect-video place-items-center bg-neutral-300 bg-cover bg-center" style={{ ...cover(s.image), borderRadius: radius }}>
        <span className="grid size-9 place-items-center rounded-full bg-black/55 text-white"><Play size={16} fill="#fff" /></span>
      </div>
    )
    return s.title ? <Titled title={s.title} look={look}>{player}</Titled> : <div className="pt-4">{player}</div>
  }
  if (s.type === 'countdown') return <Countdown s={s} look={look} />
  if (s.type === 'reviews') return <Reviews s={s} look={look} />
  if (s.type === 'tiles') {
    const tiles = s.items.map((c) => ({ key: c.id, name: c.name, image: c.image || collections.find((x) => x.handle === c.link?.value)?.image }))
    const list = !tiles.length ? (
      <div className="px-3"><Empty>Add a tile</Empty></div>
    ) : s.layout === 'grid' ? (
      <CollectionGrid items={tiles} columns={columnsOf(s.columns, 3)} width={SCREEN} shape="tile" radius={APP_RADIUS[look.shape]} circle={look.shape === 'round'} textColor={look.textColor || undefined} />
    ) : (
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-3">
        {tiles.map((c) => (
          <div key={c.key} className="w-[62px] shrink-0">
            <div className="aspect-square bg-neutral-300 bg-cover bg-center" style={{ ...cover(c.image), borderRadius: look.shape === 'round' ? '50%' : radius }} />
            <div className="mt-1 truncate text-center text-[8px] font-semibold" style={{ color: look.textColor || '#1c0d15' }}>{c.name}</div>
          </div>
        ))}
      </div>
    )
    return s.title ? <Titled title={s.title} look={look}>{list}</Titled> : <div className="pt-4">{list}</div>
  }
  if (s.type === 'spacer') return <div className="flex items-center px-3" style={{ height: s.height * 0.75 }}>{s.line && <span className="h-px w-full bg-black/10" />}</div>
  return null
}

function Reviews({ s, look }) {
  const gray = look.textColor || '#5e5e5e'
  return (
    <Titled title={s.title} look={look}>
      {!s.items.length ? (
        <div className="px-3"><Empty>Add reviews from Google Maps</Empty></div>
      ) : (
        <>
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-3">
            {s.items.map((r) => (
              <div key={r.id} className="flex min-h-[104px] w-[180px] shrink-0 flex-col gap-1.5 bg-white p-2.5 text-[#1c0d15] shadow-sm" style={{ borderRadius: RADIUS[look.shape] }}>
                <span className="flex gap-px">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={9} fill={i <= r.rating ? '#f5a623' : '#e5e5e5'} strokeWidth={0} />)}</span>
                <p dir="auto" className="line-clamp-5 flex-1 text-[9px] leading-snug">{r.text || 'Review text'}</p>
                <span dir="auto" className="truncate text-[9px] font-semibold">{r.author || 'Customer’s name'}</span>
              </div>
            ))}
          </div>
          <p className="px-3 pt-1.5 text-[8px]" style={{ color: gray }}>Selected 4 and 5 star reviews from Google Maps.</p>
          {s.url && <p className="px-3 pt-0.5 text-[9px] font-bold" style={{ color: look.textColor || RED }}>See all reviews on Google Maps</p>}
        </>
      )}
    </Titled>
  )
}

function Countdown({ s, look }) {
  const [left, setLeft] = useState(() => timeLeft(s.endsAt))
  useEffect(() => {
    setLeft(timeLeft(s.endsAt))
    const t = setInterval(() => setLeft(timeLeft(s.endsAt)), 1000)
    return () => clearInterval(t)
  }, [s.endsAt])
  if (!left) return <div className="px-3 pt-4"><Empty>{s.endsAt ? 'This countdown has ended, so it’s hidden' : 'Choose when it ends'}</Empty></div>
  const sec = Math.floor(left / 1000)
  const units = [[Math.floor(sec / 86400), 'days'], [Math.floor(sec / 3600) % 24, 'hours'], [Math.floor(sec / 60) % 60, 'min'], [sec % 60, 'sec']]
  return (
    <div className="mx-3 mt-4 p-3 text-center" style={{ background: s.color, color: look.textColor || '#fff', borderRadius: RADIUS[look.shape] }}>
      {s.title && <div className="mb-2 font-extrabold leading-tight" style={{ fontSize: TITLE_PX[look.titleSize] }}>{s.title}</div>}
      <div className="flex justify-center gap-2">
        {units.map(([n, u]) => <span key={u} className="w-10 rounded-lg bg-black/15 py-1"><span className="num block text-[14px]">{String(n).padStart(2, '0')}</span><span className="block text-[7px] opacity-85">{u}</span></span>)}
      </div>
    </div>
  )
}

function Slider({ s, look }) {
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
      <div className="relative aspect-[3/2] overflow-hidden bg-neutral-300 bg-cover bg-center" style={{ ...cover(slide.image), borderRadius: RADIUS[look.shape] }}>
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-transparent to-black/70 p-3 text-white">
          {slide.badge && <span className="mb-1 w-fit rounded-full px-2 py-0.5 text-[8px] font-semibold" style={{ background: RED }}>{slide.badge}</span>}
          <div className="font-bold leading-tight" style={{ fontSize: TITLE_PX[look.titleSize] + 2 }}>{slide.title}</div>
          {slide.subtitle && <div className="text-[10px] opacity-90">{slide.subtitle}</div>}
          {slide.button && <span className="mt-1.5 w-fit rounded-full bg-white px-3 py-1 text-[9px] font-semibold" style={{ color: RED }}>{slide.button}</span>}
        </div>
      </div>
      {n > 1 && <Dots count={n} index={i % n} onPick={setI} />}
    </div>
  )
}

function Dots({ count, index, onPick }) {
  return (
    <div className="mt-1.5 flex justify-center gap-1">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} onClick={(e) => { e.stopPropagation(); onPick(i) }} className="h-1.5 rounded-full transition-all" style={{ width: i === index ? 14 : 6, background: i === index ? RED : '#d4d4d4' }} />
      ))}
    </div>
  )
}

// A row that shows `perPage` whole cards and slides to the next ones, like the app's.
function Pages({ perPage = 1, empty, children }) {
  const row = useRef(null)
  const [index, setIndex] = useState(0)
  const cards = Children.count(children)
  if (!cards) return <div className="px-3"><Empty>{empty}</Empty></div>
  const count = Math.ceil(cards / perPage)
  // From the start of one page to the start of the next; the row's gap is 8.
  const step = () => row.current.clientWidth + 8
  const onScroll = () => {
    const { scrollLeft, clientWidth, scrollWidth } = row.current
    // A partly full last page ends early, where its cards still fill the row.
    setIndex(scrollLeft + clientWidth >= scrollWidth - 1 ? count - 1 : Math.round(scrollLeft / step()))
  }
  return (
    <>
      <div ref={row} onScroll={onScroll} className="no-scrollbar mx-3 flex snap-x snap-mandatory gap-2 overflow-x-auto">
        {children}
      </div>
      {count > 1 && <Dots count={count} index={index} onPick={(i) => row.current.scrollTo({ left: i * step(), behavior: 'smooth' })} />}
    </>
  )
}

function Titled({ title, look, seeAll, children }) {
  return (
    <div className="pt-4">
      <div className="mb-2 flex items-center justify-between px-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: RED }} />
          <span className="font-extrabold leading-tight" style={{ fontSize: TITLE_PX[look.titleSize], color: look.textColor || '#1c0d15' }}>{title}</span>
        </div>
        {seeAll && <span className="text-[8px] font-bold uppercase tracking-wide" style={{ color: RED }}>See All</span>}
      </div>
      {children}
    </div>
  )
}

const Circle = ({ look, children }) => <span className="grid place-items-center bg-white shadow-sm" style={{ width: look.px(24), height: look.px(24), borderRadius: look.radius(12) }}>{children}</span>
const Empty = ({ children }) => <div className="col-span-2 w-full rounded-xl border border-dashed border-neutral-300 py-5 text-center text-[9px] text-neutral-400">{children}</div>
