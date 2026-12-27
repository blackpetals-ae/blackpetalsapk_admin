// The editors for each kind of section in the App builder.
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, ArrowUp, ArrowDown, Upload, ImageIcon, X, CalendarRange, Copy, AlignLeft, AlignCenter, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import Toggle from '../Toggle'
import { Field } from '../Field'
import { LinkInput, IconBtn, AddButton } from '../AppFields'
import { AddOnColumnChoice, ColumnChoice, ProductColumnChoice } from '../ColumnSettings'
import { CollectionChecklist } from '../CollectionPicker'
import { useDiscounts, uploadImage } from '../../lib/queries'
import { SECTION_TYPES, STYLE_FIELDS, DEFAULT_STYLE, IMAGE_SIZES, OFFER_COLORS, makeSlide, makeOffer, makeCategory, makeReview, scheduleLabel } from '../../shared/homeLayout'
import { addOnColumnsOf, columnsOf, productColumnsOf } from '../../shared/columns'
import { bestImageSize } from '../../shared/imageSizes'
import { partOf } from '../../shared/pages'
import { iconFor } from './icons'

const move = (list, i, d) => {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const n = [...list]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

export default function SectionEditor({ s, page, update, onRemove, onDuplicate, collections, product }) {
  if (s.type === 'part') return <PartEditor s={s} page={page} update={update} product={product} />
  const t = SECTION_TYPES[s.type]
  const Icon = iconFor(s)
  if (!t) return <p className="py-10 text-center text-[13px] text-neutral-500">This section was made in a newer App Studio. You can move or hide it here.</p>
  const Editor = EDITORS[s.type]
  return (
    <div className="flex flex-col gap-4">
      <Heading Icon={Icon} title={t.label} hint={t.hint}>
        <Toggle checked={s.enabled} onChange={(v) => update({ enabled: v })} label="Show in app" />
        {!t.single && (
          <button onClick={onDuplicate} title="Duplicate section" className="grid size-8 place-items-center rounded-lg border border-black/10 bg-white text-neutral-600 hover:bg-panel"><Copy size={13} /></button>
        )}
        <button onClick={onRemove} title="Remove section" className="grid size-8 place-items-center rounded-lg border border-black/10 bg-white text-rose-600 hover:bg-rose-50"><Trash2 size={13} /></button>
      </Heading>
      {s.type === 'quickActions' ? (
        <p className="rounded-xl bg-panel px-4 py-3 text-[12px] text-neutral-600">
          Here you place the row of quick action cards. To change the cards themselves (names, icons, colours, what they open, add or remove), go to{' '}
          <Link to="/settings#shortcuts" className="font-medium text-ink underline underline-offset-2">Quick action cards</Link>.
        </p>
      ) : (
        <Editor s={s} update={update} collections={collections} />
      )}
      {STYLE_FIELDS[s.type] && <StyleEditor s={s} update={update} />}
    </div>
  )
}

function Heading({ Icon, title, hint, children }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lime"><Icon size={16} /></span>
        <div>
          <h2 className="text-[15px] font-medium">{title}</h2>
          <p className="text-[12px] text-neutral-500">{hint}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  )
}

// A part the app draws itself: it can be moved, and hidden unless the page needs it.
function PartEditor({ s, page, update, product }) {
  const part = partOf(page, s)
  const off = s.part === 'addOns' && !product?.addOnsEnabled
  return (
    <div className="flex flex-col gap-4">
      <Heading Icon={iconFor(s)} title={part.label} hint={part.hint}>
        {part.required ? (
          <span className="flex items-center gap-1.5 text-[12px] text-neutral-500"><Lock size={12} /> Always shown</span>
        ) : (
          <Toggle checked={s.enabled} onChange={(v) => update({ enabled: v })} label="Show in app" />
        )}
      </Heading>
      {s.part === 'grid' && (
        <ProductColumnChoice value={productColumnsOf(s.columns)} onChange={(columns) => update({ columns })} />
      )}
      {s.part === 'addOns' && (
        <AddOnColumnChoice value={addOnColumnsOf(s.columns)} onChange={(columns) => update({ columns })} />
      )}
      <p className="rounded-xl bg-panel px-4 py-3 text-[12px] text-neutral-600">
        {part.locked ? 'The app keeps this part at the top of the page. ' : 'Drag it in the list to move it. '}
        {s.part === 'addOns' && (
          <>
            {off && <b className="font-medium">Add-ons are switched off, so customers don’t see this. </b>}
            Titles and which add-ons show are in <Link to="/settings#product" className="font-medium text-ink underline underline-offset-2">Add-ons &amp; price label</Link>.
          </>
        )}
      </p>
    </div>
  )
}

function StyleEditor({ s, update }) {
  const fields = STYLE_FIELDS[s.type]
  const style = { ...DEFAULT_STYLE, ...s.style }
  const set = (patch) => update({ style: { ...style, ...patch } })
  const changed = Object.keys(DEFAULT_STYLE).some((k) => style[k] !== DEFAULT_STYLE[k])
  return (
    <div className="flex flex-col gap-3 border-t border-black/5 pt-4">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Style</span>
        {changed && <button onClick={() => update({ style: undefined })} className="text-[11px] text-neutral-500 underline underline-offset-2 hover:text-ink">Back to normal style</button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.includes('background') && <Group label="Background colour"><ColorChoice value={style.background} onChange={(background) => set({ background })} none="None" /></Group>}
        {fields.includes('textColor') && <Group label="Text colour"><ColorChoice value={style.textColor} onChange={(textColor) => set({ textColor })} none="Normal" /></Group>}
        {fields.includes('titleSize') && <Group label="Title size"><Choices value={style.titleSize} onChange={(titleSize) => set({ titleSize })} options={[['s', 'Small'], ['m', 'Normal'], ['l', 'Large']]} /></Group>}
        {fields.includes('shape') && <Group label="Corners"><Choices value={style.shape} onChange={(shape) => set({ shape })} options={[['square', 'Square'], ['rounded', 'Rounded'], ['round', s.type === 'tiles' ? 'Circle' : 'Extra round']]} /></Group>}
      </div>
    </div>
  )
}

function ImageEditor({ s, update, collections }) {
  return (
    <div className="grid gap-3 xl:grid-cols-[220px_minmax(0,1fr)]">
      <div className="max-w-[360px]"><ImageInput value={s.image} onChange={(image) => update({ image })} size={bestImageSize(s)} /></div>
      <div className="grid content-start gap-3">
        <Group label="Shape on the phone"><Choices value={s.size} onChange={(size) => update({ size })} options={IMAGE_SIZES} /></Group>
        <LinkInput value={s.link} onChange={(link) => update({ link })} collections={collections} />
      </div>
    </div>
  )
}

function TextEditor({ s, update, collections }) {
  return (
    <div className="grid gap-3">
      <Field label="Heading (optional)"><input className="input" maxLength={80} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <Field label="Paragraph (optional)"><textarea className="input min-h-[110px]" maxLength={2000} value={s.body} onChange={(e) => update({ body: e.target.value })} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Group label="Position"><Choices value={s.align} onChange={(align) => update({ align })} options={[['left', <AlignLeft key="l" size={14} aria-label="Left" />], ['center', <AlignCenter key="c" size={14} aria-label="Centre" />]]} /></Group>
        <Field label="Button text (optional)"><input className="input" maxLength={24} value={s.button} onChange={(e) => update({ button: e.target.value })} placeholder="Shop now" /></Field>
        {s.button && <LinkInput value={s.link} onChange={(link) => update({ link })} collections={collections} />}
      </div>
    </div>
  )
}

function VideoEditor({ s, update }) {
  return (
    <div className="grid gap-3 xl:grid-cols-[220px_minmax(0,1fr)]">
      <div className="max-w-[360px]"><ImageInput value={s.image} onChange={(image) => update({ image })} size={bestImageSize(s)} /></div>
      <div className="grid content-start gap-3">
        <Field label="Title (optional)"><input className="input" maxLength={60} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
        <Field label="Video link"><input className="input" value={s.url} onChange={(e) => update({ url: e.target.value.trim() })} placeholder="https://www.youtube.com/watch?v=…" /></Field>
        <p className="text-[12px] text-neutral-500">The app shows the cover picture with a play button. Tapping it plays the video on top of the app.</p>
      </div>
    </div>
  )
}

function CountdownEditor({ s, update, collections }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Title"><input className="input" maxLength={40} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <Field label="Ends at (UAE time)"><input type="datetime-local" className="input num" value={s.endsAt} onChange={(e) => update({ endsAt: e.target.value })} /></Field>
      <Group label="Colour"><Swatches value={s.color} onChange={(color) => update({ color })} /></Group>
      <LinkInput value={s.link} onChange={(link) => update({ link })} collections={collections} />
    </div>
  )
}

function TilesEditor({ s, update, collections }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Section title (optional)"><input className="input" maxLength={30} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
        <Group label="Layout"><Choices value={s.layout} onChange={(layout) => update({ layout })} options={[['row', 'Row to swipe'], ['grid', 'Grid']]} /></Group>
      </div>
      {s.layout === 'grid' && <ColumnChoice value={columnsOf(s.columns, 3)} onChange={(columns) => update({ columns })} />}
      <CardList s={s} update={update} collections={collections} />
    </div>
  )
}

function ReviewsEditor({ s, update }) {
  const setItems = (fn) => update({ items: fn(s.items) })
  const setItem = (id, patch) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  return (
    <div className="flex flex-col gap-3">
      <Field label="Section title"><input className="input" maxLength={40} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <Field label="Your shop's Google Maps link (optional)">
        <input className="input" value={s.url} onChange={(e) => update({ url: e.target.value.trim() })} placeholder="https://share.google/…" />
      </Field>
      <p className="text-[12px] text-neutral-500">
        With a link, customers get a button to see all your reviews on Google Maps. Copy each review below exactly as the customer wrote it.
      </p>
      {s.items.map((x, i) => (
        <ItemCard
          key={x.id}
          index={i}
          count={s.items.length}
          title={x.author || `Review ${i + 1}`}
          onMove={(d) => setItems((l) => move(l, i, d))}
          onRemove={() => setItems((l) => l.filter((y) => y.id !== x.id))}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Customer's name"><input className="input" maxLength={60} value={x.author} onChange={(e) => setItem(x.id, { author: e.target.value })} /></Field>
            <Group label="Stars"><Choices value={x.rating} onChange={(rating) => setItem(x.id, { rating })} options={[[5, '5 stars'], [4, '4 stars']]} /></Group>
            <div className="sm:col-span-2">
              <Field label="Review"><textarea className="input min-h-[90px]" maxLength={1000} value={x.text} onChange={(e) => setItem(x.id, { text: e.target.value })} /></Field>
            </div>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => setItems((l) => [...l, makeReview()])}>Add review</AddButton>
    </div>
  )
}

function SpacerEditor({ s, update }) {
  return (
    <div className="grid items-end gap-3 sm:grid-cols-2">
      <Field label={`Height: ${s.height}`}><input type="range" min={8} max={120} step={4} value={s.height} onChange={(e) => update({ height: Number(e.target.value) })} className="accent-ink" /></Field>
      <Toggle checked={s.line} onChange={(line) => update({ line })} label="Show a thin line" />
    </div>
  )
}

function AnnouncementEditor({ s, update, collections }) {
  return (
    <div className="grid gap-3">
      <Field label="Text">
        <input className="input" maxLength={70} value={s.text} onChange={(e) => update({ text: e.target.value })} placeholder="Free same-day delivery across Dubai" />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Group label="Colour"><Swatches value={s.color} onChange={(color) => update({ color })} /></Group>
        <LinkInput value={s.link} onChange={(link) => update({ link })} collections={collections} />
      </div>
    </div>
  )
}

function SliderEditor({ s, update, collections }) {
  const setSlides = (fn) => update({ slides: fn(s.slides) })
  const setSlide = (id, patch) => setSlides((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  return (
    <div className="flex flex-col gap-3">
      <Toggle checked={s.autoplay} onChange={(v) => update({ autoplay: v })} label="Slide automatically every few seconds" />
      {s.slides.map((x, i) => (
        <ItemCard
          key={x.id}
          index={i}
          count={s.slides.length}
          title={x.title || `Banner ${i + 1}`}
          item={x}
          onToggle={(enabled) => setSlide(x.id, { enabled })}
          onMove={(d) => setSlides((l) => move(l, i, d))}
          onRemove={s.slides.length > 1 ? () => setSlides((l) => l.filter((y) => y.id !== x.id)) : null}
        >
          <div className="grid gap-3 xl:grid-cols-[220px_minmax(0,1fr)]">
            <div className="max-w-[360px]"><ImageInput value={x.image} onChange={(image) => setSlide(x.id, { image })} size={bestImageSize(s)} note="Keep the main part in the middle: some phones trim the edges." /></div>
            <div className="grid content-start gap-3 sm:grid-cols-2">
              <Field label="Title"><input className="input" maxLength={40} value={x.title} onChange={(e) => setSlide(x.id, { title: e.target.value })} /></Field>
              <Field label="Subtitle"><input className="input" maxLength={60} value={x.subtitle} onChange={(e) => setSlide(x.id, { subtitle: e.target.value })} /></Field>
              <Field label="Badge (optional)"><input className="input" maxLength={20} value={x.badge} onChange={(e) => setSlide(x.id, { badge: e.target.value })} placeholder="Limited Offer" /></Field>
              <Field label="Button text (optional)"><input className="input" maxLength={20} value={x.button} onChange={(e) => setSlide(x.id, { button: e.target.value })} placeholder="Shop Now" /></Field>
              <LinkInput value={x.link} onChange={(link) => setSlide(x.id, { link })} collections={collections} />
              <DateRange item={x} onChange={(p) => setSlide(x.id, p)} />
            </div>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => setSlides((l) => [...l, makeSlide()])}>Add banner</AddButton>
    </div>
  )
}

function CategoriesEditor({ s, update, collections }) {
  return (
    <div className="flex flex-col gap-3">
      <Field label="Section title"><input className="input" maxLength={30} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <ColumnChoice value={columnsOf(s.columns, 2)} onChange={(columns) => update({ columns })} />
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-panel p-1 text-[12px]">
        {[['auto', 'Automatic', 'All Shopify collections, as today'], ['custom', 'Hand-picked', 'Choose which, in your order, with your own images']].map(([v, l, h]) => (
          <button key={v} onClick={() => update({ source: v })} className={`rounded-lg px-3 py-2 text-left ${s.source === v ? 'bg-white shadow-sm' : 'text-neutral-500'}`}>
            <span className="block font-medium">{l}</span>
            <span className="block text-[11px] text-neutral-500">{h}</span>
          </button>
        ))}
      </div>
      {s.source === 'custom' && <CardList s={s} update={update} collections={collections} withSubtitle />}
      {s.source === 'auto' && <p className="text-[12px] text-neutral-500">The app lists your Shopify collections with their own images. Switch to Hand-picked to choose which ones appear and in what order.</p>}
    </div>
  )
}

// Hand-picked cards (picture, name, link), used by Categories and Collection tiles.
function CardList({ s, update, collections, withSubtitle }) {
  const setItems = (fn) => update({ items: fn(s.items) })
  const setItem = (id, patch) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const opens = (x, handle) => x.link?.type === 'collection' && x.link.value === handle
  const toggle = (c, on) => {
    if (on) return setItems((l) => [...l, makeCategory({ name: c.title, subtitle: c.count != null ? `${c.count} Items` : '', link: { type: 'collection', value: c.handle } })])
    const own = s.items.some((x) => opens(x, c.handle) && x.image)
    if (own && !confirm(`Remove “${c.title}” and the picture you added to it?`)) return
    setItems((l) => l.filter((x) => !opens(x, c.handle)))
  }
  return (
    <>
      {s.items.map((x, i) => (
        <ItemCard
          key={x.id}
          index={i}
          count={s.items.length}
          title={x.name || `Item ${i + 1}`}
          onMove={(d) => setItems((l) => move(l, i, d))}
          onRemove={() => setItems((l) => l.filter((y) => y.id !== x.id))}
        >
          <div className="grid gap-3 md:grid-cols-[120px_minmax(0,1fr)]">
            <ImageInput value={x.image} onChange={(image) => setItem(x.id, { image })} size={bestImageSize(s)} placeholder={collections.find((c) => c.handle === x.link?.value)?.image} />
            <div className="grid content-start gap-3 sm:grid-cols-2">
              <Field label="Name"><input className="input" maxLength={24} value={x.name} onChange={(e) => setItem(x.id, { name: e.target.value })} /></Field>
              {withSubtitle && <Field label="Small text (optional)"><input className="input" maxLength={24} value={x.subtitle} onChange={(e) => setItem(x.id, { subtitle: e.target.value })} placeholder="120+ Items" /></Field>}
              <LinkInput value={x.link} onChange={(link) => setItem(x.id, { link })} collections={collections} />
            </div>
          </div>
        </ItemCard>
      ))}
      <CollectionChecklist label="this section" checked={s.items.filter((x) => x.link?.type === 'collection').map((x) => x.link.value)} onToggle={toggle} startOpen={s.items.length === 0} />
      <AddButton onClick={() => setItems((l) => [...l, makeCategory()])}>Blank item</AddButton>
    </>
  )
}

function OffersEditor({ s, update, collections }) {
  const { data } = useDiscounts()
  const codes = (data?.discounts ?? []).filter((d) => d.status?.toLowerCase() === 'active').map((d) => d.code)
  const setItems = (fn) => update({ items: fn(s.items) })
  const setItem = (id, patch) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  return (
    <div className="flex flex-col gap-3">
      <Field label="Section title"><input className="input" maxLength={30} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <datalist id="discount-codes">{codes.map((c) => <option key={c} value={c} />)}</datalist>
      {s.items.map((x, i) => (
        <ItemCard
          key={x.id}
          index={i}
          count={s.items.length}
          title={x.title || `Offer ${i + 1}`}
          item={x}
          onToggle={(enabled) => setItem(x.id, { enabled })}
          onMove={(d) => setItems((l) => move(l, i, d))}
          onRemove={() => setItems((l) => l.filter((y) => y.id !== x.id))}
        >
          <div className="grid gap-3 md:grid-cols-[120px_minmax(0,1fr)]">
            <ImageInput value={x.image} onChange={(image) => setItem(x.id, { image })} size={bestImageSize(s)} optional />
            <div className="grid content-start gap-3 sm:grid-cols-2">
              <Field label="Headline"><input className="input" maxLength={40} value={x.title} onChange={(e) => setItem(x.id, { title: e.target.value })} /></Field>
              <Field label="Small text"><input className="input" maxLength={50} value={x.subtitle} onChange={(e) => setItem(x.id, { subtitle: e.target.value })} /></Field>
              <Field label="Discount code shown (optional)">
                <input className="input num uppercase" list="discount-codes" maxLength={24} value={x.code} onChange={(e) => setItem(x.id, { code: e.target.value.toUpperCase().replace(/\s/g, '') })} placeholder="UAE55" />
              </Field>
              <Group label="Card colour"><Swatches value={x.color} onChange={(color) => setItem(x.id, { color })} /></Group>
              <LinkInput value={x.link} onChange={(link) => setItem(x.id, { link })} collections={collections} />
              <DateRange item={x} onChange={(p) => setItem(x.id, p)} />
            </div>
          </div>
          {x.code && codes.length > 0 && !codes.includes(x.code) && (
            <p className="mt-2 text-[11px] text-amber-700">“{x.code}” isn't an active discount code in Shopify, so customers can't use it yet. Create it in Shopify → Discounts first.</p>
          )}
        </ItemCard>
      ))}
      <AddButton onClick={() => setItems((l) => [...l, makeOffer({ color: OFFER_COLORS[l.length % OFFER_COLORS.length] })])}>Add offer</AddButton>
    </div>
  )
}

function ProductsEditor({ s, update, collections }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Section title"><input className="input" maxLength={30} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <Field label="Products from collection">
        <select className="input" value={s.collection} onChange={(e) => update({ collection: e.target.value })}>
          <option value="">Choose a collection…</option>
          {collections.map((c) => <option key={c.handle} value={c.handle}>{c.title}{c.count != null ? ` (${c.count})` : ''}</option>)}
        </select>
      </Field>
      <Field label="How many products">
        <select className="input num" value={s.limit} onChange={(e) => update({ limit: Number(e.target.value) })}>
          {[4, 6, 8, 10, 12, 16, 20].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </Field>
      <p className="self-end text-[12px] text-neutral-500">Tip: make a “Bestsellers” or “New arrivals” collection in Shopify and pick it here.</p>
    </div>
  )
}

const EDITORS = {
  announcement: AnnouncementEditor,
  slider: SliderEditor,
  image: ImageEditor,
  text: TextEditor,
  video: VideoEditor,
  countdown: CountdownEditor,
  tiles: TilesEditor,
  spacer: SpacerEditor,
  categories: CategoriesEditor,
  offers: OffersEditor,
  products: ProductsEditor,
  reviews: ReviewsEditor,
}

// ---------------------------------------------------------------- small building blocks

// Like Field, for a set of buttons (a <label> would press the first one when clicked).
function Group({ label, children }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1 text-[12px] text-neutral-500">
      {label}
      {children}
    </div>
  )
}

function Choices({ value, onChange, options }) {
  return (
    <div className="flex gap-1 rounded-xl bg-panel p-1 text-[12px]">
      {options.map(([v, label]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`grid min-w-0 flex-1 place-items-center rounded-lg px-2 py-1.5 ${value === v ? 'bg-white font-medium text-ink shadow-sm' : 'text-neutral-500 hover:text-ink'}`}>{label}</button>
      ))}
    </div>
  )
}

// A colour, or the app's normal one.
function ColorChoice({ value, onChange, none }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" aria-pressed={!value} onClick={() => onChange('')} className={`rounded-full border px-2.5 py-1 text-[11px] ${value ? 'border-black/10 bg-white text-neutral-500' : 'border-ink bg-ink text-white'}`}>{none}</button>
      {['#ffffff', '#fff5f7', '#fdf6e3', '#111113', '#d60407'].map((c) => (
        <button key={c} type="button" onClick={() => onChange(c)} aria-label={c} className={`size-7 rounded-full border ${value === c ? 'border-white ring-2 ring-ink' : 'border-black/15'}`} style={{ background: c }} />
      ))}
      <input type="color" value={value || '#ffffff'} onChange={(e) => onChange(e.target.value)} className="size-7 cursor-pointer rounded-full border border-black/10 bg-white p-0.5" title="Custom colour" />
    </div>
  )
}

function ItemCard({ index, count, title, item, onToggle, onMove, onRemove, children }) {
  const status = item ? scheduleLabel(item) : null
  return (
    <div className={`rounded-xl border border-black/5 bg-panel/60 p-3 ${item && item.enabled === false ? 'opacity-60' : ''}`}>
      <div className="mb-3 flex items-center gap-2">
        <span className="num grid size-6 place-items-center rounded-md bg-white text-[11px] text-neutral-500">{index + 1}</span>
        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{title}</span>
        {status && (
          <span className={`hidden rounded-full px-2 py-0.5 text-[11px] sm:inline ${status === 'Showing' || status.startsWith('Until') ? 'bg-lime/60' : status === 'Ended' || status === 'Hidden' ? 'bg-neutral-200 text-neutral-500' : 'bg-amber-100 text-amber-800'}`}>{status}</span>
        )}
        {onToggle && <Toggle checked={item.enabled !== false} onChange={onToggle} title="Show in app" />}
        <IconBtn title="Move up" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp size={12} /></IconBtn>
        <IconBtn title="Move down" disabled={index === count - 1} onClick={() => onMove(1)}><ArrowDown size={12} /></IconBtn>
        {onRemove && <IconBtn title="Remove" onClick={onRemove} danger><Trash2 size={12} /></IconBtn>}
      </div>
      {children}
    </div>
  )
}

// `size` is the best [width, height] in pixels. The box has that shape, so it shows what the app will crop.
function ImageInput({ value, onChange, size, note, optional, placeholder }) {
  const file = useRef(null)
  const [busy, setBusy] = useState(false)
  const pick = async (f) => {
    if (!f) return
    setBusy(true)
    try {
      const { url } = await uploadImage(f)
      onChange(url)
      toast.success('Image uploaded to Shopify Files')
    } catch (e) {
      toast.error(e.notConfigured ? 'Demo mode: connect Shopify to upload. You can paste an image link for now.' : e.message)
    } finally {
      setBusy(false)
      if (file.current) file.current.value = ''
    }
  }
  const shown = value || placeholder
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => file.current?.click()}
        className="relative grid w-full place-items-center overflow-hidden rounded-lg border border-dashed border-black/15 bg-white bg-cover bg-center text-neutral-400"
        style={{ aspectRatio: size[0] / size[1], backgroundImage: shown ? `url("${shown}")` : undefined }}
        title="Upload an image"
      >
        {!shown && (
          <span className="flex flex-col items-center gap-1 text-[11px]">
            <ImageIcon size={18} /> {optional ? 'Image (optional)' : 'Add image'}
          </span>
        )}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/80 text-[11px] text-ink">Uploading…</span>}
        {!value && placeholder && <span className="absolute bottom-1 left-1 rounded bg-white/90 px-1.5 text-[10px] text-neutral-600">Collection image</span>}
      </button>
      <p className="text-[11px] leading-snug text-neutral-500">
        Best size: <span className="num whitespace-nowrap text-ink">{size[0]} × {size[1]} px</span>, <span className="whitespace-nowrap">up to 5 MB.</span>{note && ` ${note}`}
      </p>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => pick(e.target.files?.[0])} />
      <div className="flex gap-1">
        <input className="input min-w-0 flex-1 !px-2 !py-1.5 !text-[11px]" value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="…or paste image link" />
        <IconBtn title="Upload" onClick={() => file.current?.click()}><Upload size={12} /></IconBtn>
        {value && <IconBtn title="Remove image" onClick={() => onChange('')}><X size={12} /></IconBtn>}
      </div>
    </div>
  )
}


function DateRange({ item, onChange }) {
  return (
    <div className="sm:col-span-2"><Field label={<span className="flex items-center gap-1"><CalendarRange size={12} /> Show only between these dates (optional)</span>}>
      <div className="flex items-center gap-1.5">
        <input type="date" className="input num min-w-0 flex-1 !px-2 sm:max-w-[170px]" value={item.startsAt} onChange={(e) => onChange({ startsAt: e.target.value })} aria-label="From" />
        <span className="text-neutral-400">–</span>
        <input type="date" className="input num min-w-0 flex-1 !px-2 sm:max-w-[170px]" value={item.endsAt} min={item.startsAt || undefined} onChange={(e) => onChange({ endsAt: e.target.value })} aria-label="Until" />
      </div>
    </Field></div>
  )
}

function Swatches({ value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {OFFER_COLORS.map((c) => (
        <button key={c} type="button" onClick={() => onChange(c)} aria-label={c} className={`size-7 rounded-full border-2 ${value === c ? 'border-lime-deep ring-2 ring-ink' : 'border-white shadow-sm'}`} style={{ background: c }} />
      ))}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="size-7 cursor-pointer rounded-full border border-black/10 bg-white p-0.5" title="Custom colour" />
    </div>
  )
}
