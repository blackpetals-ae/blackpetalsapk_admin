// "App home": the super admin builds the mobile app's home screen: banners, categories,
// offers, product rows, in any order. Saved into the app config; the app shows it next time it opens.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Save, Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, Megaphone, GalleryHorizontal, Zap, LayoutGrid,
  BadgePercent, ShoppingBasket, Upload, ImageIcon, Undo2, X, Smartphone, CalendarRange,
} from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../components/PageHeader'
import Toggle from '../components/Toggle'
import AppHomePreview from '../components/AppHomePreview'
import { Field } from '../components/Field'
import { LinkInput, IconBtn, AddButton } from '../components/AppFields'
import { useAppSettings, useSaveAppSettings, useCollections, useDiscounts, uploadImage } from '../lib/queries'
import {
  SECTION_TYPES, OFFER_COLORS, makeSlide, makeOffer, makeCategory, scheduleLabel, homeProblems,
} from '../shared/homeLayout'

const ICONS = { announcement: Megaphone, slider: GalleryHorizontal, quickActions: Zap, categories: LayoutGrid, offers: BadgePercent, products: ShoppingBasket }

const move = (list, i, d) => {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const n = [...list]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

export default function AppHome() {
  const { data, isLoading } = useAppSettings()
  const { data: colData } = useCollections()
  const save = useSaveAppSettings()
  const [cfg, setCfg] = useState(null)
  const [selected, setSelected] = useState(null)
  const [adding, setAdding] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const editorRef = useRef(null)
  const collections = colData?.collections ?? []

  useEffect(() => {
    if (data?.config) {
      setCfg(structuredClone(data.config))
      const fromLink = window.location.hash.slice(1) // e.g. /#offers opens that section
      const list = data.config.home.sections
      setSelected((cur) => cur ?? list.find((s) => s.id === fromLink || s.type === fromLink)?.id ?? list.find((s) => s.type === 'slider')?.id ?? list[0]?.id)
    }
  }, [data])

  const dirty = useMemo(() => cfg && data && JSON.stringify(cfg.home) !== JSON.stringify(data.config.home), [cfg, data])
  const problems = useMemo(() => (cfg ? homeProblems(cfg.home) : []), [cfg])

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const h = (e) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  if (isLoading || !cfg) return <p className="py-10 text-center text-[13px] text-neutral-400">Loading the app layout…</p>

  const sections = cfg.home.sections
  const setSections = (fn) => setCfg((c) => ({ ...c, home: { ...c.home, sections: fn(c.home.sections) } }))
  const update = (id, patch) => setSections((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  const current = sections.find((s) => s.id === selected)
  // On phones and tablets the editor sits under the list: bring it into view.
  const choose = (id) => {
    setSelected(id)
    if (window.innerWidth < 1024) setTimeout(() => editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const add = (type) => {
    const s = SECTION_TYPES[type].make()
    setSections((l) => [...l, s])
    choose(s.id)
    setAdding(false)
  }
  const remove = (id) => {
    const s = sections.find((x) => x.id === id)
    if (!confirm(`Remove “${s.title || SECTION_TYPES[s.type].label}” from the app's home screen?`)) return
    setSections((l) => l.filter((x) => x.id !== id))
    setSelected(sections.find((x) => x.id !== id)?.id ?? null)
  }

  return (
    <div className="flex flex-col gap-4 pb-16">
      <PageHeader title="App home" scoped={false} demo={data?.demo} subtitle="Build the home screen of the Black Petals app. Customers see changes the next time they open the app.">
        {dirty && (
          <button onClick={() => setCfg(structuredClone(data.config))} className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-[12px] text-neutral-600">
            <Undo2 size={13} /> Discard
          </button>
        )}
        <button onClick={() => setShowPreview(true)} className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-[12px] text-neutral-600 2xl:hidden">
          <Smartphone size={13} /> Preview
        </button>
        <button
          disabled={!dirty || save.isPending || problems.length > 0}
          onClick={() => save.mutate(cfg)}
          title={problems[0]}
          className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-white disabled:opacity-40"
        >
          <Save size={14} /> {save.isPending ? 'Publishing…' : dirty ? 'Publish to app' : 'Published'}
        </button>
      </PageHeader>

      {dirty && problems.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[12px] text-amber-900">
          <b className="font-medium">Fix before publishing:</b> {problems.join(' · ')}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[270px_minmax(0,1fr)] 2xl:grid-cols-[270px_minmax(0,1fr)_320px]">
        {/* section list */}
        <section className="card p-2 lg:sticky lg:top-4">
          <div className="eyebrow px-2 pb-1.5 pt-2">Home screen, top to bottom</div>
          <ul className="flex flex-col gap-0.5">
            {sections.map((s, i) => {
              const Icon = ICONS[s.type]
              return (
                <li key={s.id}>
                  <div
                    onClick={() => choose(s.id)}
                    className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 ${selected === s.id ? 'border border-black/5 bg-panel shadow-sm' : 'border border-transparent hover:bg-panel/60'}`}
                  >
                    <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${s.enabled ? 'bg-lime/60 text-ink' : 'bg-neutral-100 text-neutral-400'}`}><Icon size={14} /></span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[13px] ${s.enabled ? 'font-medium' : 'text-neutral-400 line-through decoration-neutral-300'}`}>
                        {s.title || SECTION_TYPES[s.type].label}
                      </span>
                      <span className="block truncate text-[11px] text-neutral-400">{summary(s)}</span>
                    </span>
                    <span className="flex shrink-0 items-center opacity-70 group-hover:opacity-100">
                      <IconBtn title="Move up" disabled={i === 0} onClick={() => setSections((l) => move(l, i, -1))}><ArrowUp size={12} /></IconBtn>
                      <IconBtn title="Move down" disabled={i === sections.length - 1} onClick={() => setSections((l) => move(l, i, 1))}><ArrowDown size={12} /></IconBtn>
                      <IconBtn title={s.enabled ? 'Hide in app' : 'Show in app'} onClick={() => update(s.id, { enabled: !s.enabled })}>{s.enabled ? <Eye size={12} /> : <EyeOff size={12} />}</IconBtn>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>

          {adding ? (
            <div className="mt-2 rounded-xl border border-black/5 bg-panel p-1.5">
              <div className="flex items-center justify-between px-1.5 pb-1 pt-0.5">
                <span className="eyebrow">Add a section</span>
                <button onClick={() => setAdding(false)} className="text-neutral-400 hover:text-ink" aria-label="Close"><X size={13} /></button>
              </div>
              {Object.entries(SECTION_TYPES).map(([type, t]) => {
                const Icon = ICONS[type]
                const taken = t.single && sections.some((s) => s.type === type)
                return (
                  <button key={type} disabled={taken} onClick={() => add(type)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent">
                    <Icon size={14} className="mt-0.5 shrink-0 text-neutral-500" />
                    <span>
                      <span className="block text-[12px] font-medium">{t.label}</span>
                      <span className="block text-[11px] text-neutral-500">{taken ? 'Already on the home screen' : t.hint}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <button onClick={() => setAdding(true)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/15 py-2 text-[12px] text-neutral-600 hover:border-black/30 hover:text-ink">
              <Plus size={13} /> Add section
            </button>
          )}
        </section>

        {/* editor */}
        <section ref={editorRef} className="card min-w-0 scroll-mt-20 p-4 sm:p-5">
          {!current ? (
            <p className="py-16 text-center text-[13px] text-neutral-400">Choose a section on the left, or add one.</p>
          ) : (
            <SectionEditor key={current.id} s={current} update={(patch) => update(current.id, patch)} onRemove={() => remove(current.id)} collections={collections} />
          )}
        </section>

        {/* live preview on wide screens */}
        <section className="hidden 2xl:sticky 2xl:top-4 2xl:block">
          <div className="eyebrow mb-2 flex items-center gap-1.5"><Smartphone size={12} /> Preview, as customers see it today</div>
          <AppHomePreview home={cfg.home} quickActions={cfg.quickActions} brand={cfg.brand} collections={collections} selectedId={selected} onSelect={setSelected} />
        </section>
      </div>

      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 2xl:hidden" onClick={() => setShowPreview(false)}>
          <div onClick={(e) => e.stopPropagation()} className="flex max-h-full flex-col items-center gap-3">
            <AppHomePreview home={cfg.home} quickActions={cfg.quickActions} brand={cfg.brand} collections={collections} selectedId={selected} onSelect={(id) => { setShowPreview(false); choose(id) }} />
            <button onClick={() => setShowPreview(false)} className="rounded-full bg-white px-4 py-2 text-[12px] font-medium">Close preview</button>
          </div>
        </div>
      )}
    </div>
  )
}

function summary(s) {
  switch (s.type) {
    case 'announcement': return s.text || 'No text'
    case 'slider': return `${s.slides.length} banner${s.slides.length === 1 ? '' : 's'}${s.autoplay ? ' · auto-slide' : ''}`
    case 'quickActions': return 'Shortcut cards'
    case 'categories': return s.source === 'auto' ? 'Automatic from Shopify' : `${s.items.length} hand-picked`
    case 'offers': return `${s.items.length} offer${s.items.length === 1 ? '' : 's'}`
    case 'products': return s.collection ? `From ${s.collection}` : 'No collection yet'
    default: return ''
  }
}

// ---------------------------------------------------------------- section editors

function SectionEditor({ s, update, onRemove, collections }) {
  const t = SECTION_TYPES[s.type]
  const Icon = ICONS[s.type]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-lime"><Icon size={16} /></span>
          <div>
            <h2 className="text-[15px] font-medium">{t.label}</h2>
            <p className="text-[12px] text-neutral-500">{t.hint}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Toggle checked={s.enabled} onChange={(v) => update({ enabled: v })} label="Show in app" />
          <button onClick={onRemove} title="Remove section" className="grid size-8 place-items-center rounded-lg border border-black/10 bg-white text-rose-600 hover:bg-rose-50"><Trash2 size={13} /></button>
        </div>
      </div>

      {s.type === 'announcement' && <AnnouncementEditor s={s} update={update} collections={collections} />}
      {s.type === 'slider' && <SliderEditor s={s} update={update} collections={collections} />}
      {s.type === 'quickActions' && (
        <p className="rounded-xl bg-panel px-4 py-3 text-[12px] text-neutral-600">
          Here you place the row of shortcut cards on the home screen. To change the cards themselves (names, icons, colours, what they open, add or remove), go to{' '}
          <Link to="/settings#menu" className="font-medium text-ink underline underline-offset-2">App settings → Menu &amp; shortcuts</Link>.
        </p>
      )}
      {s.type === 'categories' && <CategoriesEditor s={s} update={update} collections={collections} />}
      {s.type === 'offers' && <OffersEditor s={s} update={update} collections={collections} />}
      {s.type === 'products' && <ProductsEditor s={s} update={update} collections={collections} />}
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
        <Field label="Colour"><Swatches value={s.color} onChange={(color) => update({ color })} /></Field>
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
            <div className="max-w-[360px]"><ImageInput value={x.image} onChange={(image) => setSlide(x.id, { image })} wide /></div>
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
  const setItems = (fn) => update({ items: fn(s.items) })
  const setItem = (id, patch) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const addFrom = (handle) => {
    const c = collections.find((x) => x.handle === handle)
    if (c) setItems((l) => [...l, makeCategory({ name: c.title, subtitle: c.count != null ? `${c.count} Items` : '', link: { type: 'collection', value: c.handle } })])
  }
  return (
    <div className="flex flex-col gap-3">
      <Field label="Section title"><input className="input" maxLength={30} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-panel p-1 text-[12px]">
        {[['auto', 'Automatic', 'All Shopify collections, as today'], ['custom', 'Hand-picked', 'Choose which, in your order, with your own images']].map(([v, l, h]) => (
          <button key={v} onClick={() => update({ source: v })} className={`rounded-lg px-3 py-2 text-left ${s.source === v ? 'bg-white shadow-sm' : 'text-neutral-500'}`}>
            <span className="block font-medium">{l}</span>
            <span className="block text-[11px] text-neutral-500">{h}</span>
          </button>
        ))}
      </div>
      {s.source === 'custom' && (
        <>
          {s.items.map((x, i) => (
            <ItemCard
              key={x.id}
              index={i}
              count={s.items.length}
              title={x.name || `Category ${i + 1}`}
              onMove={(d) => setItems((l) => move(l, i, d))}
              onRemove={() => setItems((l) => l.filter((y) => y.id !== x.id))}
            >
              <div className="grid gap-3 md:grid-cols-[120px_minmax(0,1fr)]">
                <ImageInput value={x.image} onChange={(image) => setItem(x.id, { image })} placeholder={collections.find((c) => c.handle === x.link?.value)?.image} />
                <div className="grid content-start gap-3 sm:grid-cols-2">
                  <Field label="Name"><input className="input" maxLength={24} value={x.name} onChange={(e) => setItem(x.id, { name: e.target.value })} /></Field>
                  <Field label="Small text (optional)"><input className="input" maxLength={24} value={x.subtitle} onChange={(e) => setItem(x.id, { subtitle: e.target.value })} placeholder="120+ Items" /></Field>
                  <LinkInput value={x.link} onChange={(link) => setItem(x.id, { link })} collections={collections} />
                </div>
              </div>
            </ItemCard>
          ))}
          <div className="flex flex-wrap gap-2">
            <select className="input flex-1" value="" onChange={(e) => addFrom(e.target.value)}>
              <option value="">+ Add a collection as a category…</option>
              {collections.map((c) => <option key={c.handle} value={c.handle}>{c.title}</option>)}
            </select>
            <AddButton onClick={() => setItems((l) => [...l, makeCategory()])}>Blank category</AddButton>
          </div>
        </>
      )}
      {s.source === 'auto' && <p className="text-[12px] text-neutral-500">The app lists your Shopify collections with their own images. Switch to Hand-picked to choose which ones appear and in what order.</p>}
    </div>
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
            <ImageInput value={x.image} onChange={(image) => setItem(x.id, { image })} optional />
            <div className="grid content-start gap-3 sm:grid-cols-2">
              <Field label="Headline"><input className="input" maxLength={40} value={x.title} onChange={(e) => setItem(x.id, { title: e.target.value })} /></Field>
              <Field label="Small text"><input className="input" maxLength={50} value={x.subtitle} onChange={(e) => setItem(x.id, { subtitle: e.target.value })} /></Field>
              <Field label="Discount code shown (optional)">
                <input className="input num uppercase" list="discount-codes" maxLength={24} value={x.code} onChange={(e) => setItem(x.id, { code: e.target.value.toUpperCase().replace(/\s/g, '') })} placeholder="UAE55" />
              </Field>
              <Field label="Card colour"><Swatches value={x.color} onChange={(color) => setItem(x.id, { color })} /></Field>
              <LinkInput value={x.link} onChange={(link) => setItem(x.id, { link })} collections={collections} />
              <DateRange item={x} onChange={(p) => setItem(x.id, p)} />
            </div>
          </div>
          {x.code && codes.length > 0 && !codes.includes(x.code) && (
            <p className="mt-2 text-[11px] text-amber-700">“{x.code}” isn't an active discount code in Shopify, so customers can't use it yet. Create it in the admin portal's Discounts page first.</p>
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

// ---------------------------------------------------------------- small building blocks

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

function ImageInput({ value, onChange, wide, optional, placeholder }) {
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
        className={`relative grid w-full place-items-center overflow-hidden rounded-lg border border-dashed border-black/15 bg-white bg-cover bg-center text-neutral-400 ${wide ? 'aspect-[16/9]' : 'aspect-square'}`}
        style={shown ? { backgroundImage: `url("${shown}")` } : undefined}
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
