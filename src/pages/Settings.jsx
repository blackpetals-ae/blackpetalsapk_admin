// App settings: everything in the Black Petals app that doesn't come from Shopify.
// Read by the app (lib/appConfig.ts) the next time it opens. The app's pages are edited in the App builder.
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Plus, Trash2, ArrowUp, ArrowDown, LayoutTemplate, ArrowRight, ShoppingBag, Menu, Library,
  Package, Type, LifeBuoy, RefreshCw, Store, X, PauseCircle, Eye, EyeOff, GripVertical,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Toggle from '../components/Toggle'
import { Field } from '../components/Field'
import { AppPages, LinkInput, IconBtn, AddButton } from '../components/AppFields'
import CollectionPicker from '../components/CollectionPicker'
import UnsavedBar from '../components/UnsavedBar'
import { useAppSettings, useSaveAppSettings, useCollections } from '../lib/queries'
import { useUnsaved } from '../lib/unsaved'
import { useDragSensors } from '../lib/drag'
import { EMIRATES } from '../config/appContract'
import { isShown, isTabShown } from '../config/hiddenFeatures'
import { APP_ICONS, GRADIENTS, controlProblems, uidc, withControlDefaults } from '../shared/appControls'

const TABS = [
  ['ordering', 'Ordering', ShoppingBag],
  ['menu', 'Menu & shortcuts', Menu],
  ['collections', 'Collections', Library],
  ['product', 'Product & cart', Package],
  ['texts', 'Texts', Type],
  ['support', 'Support & links', LifeBuoy],
  ['updates', 'App updates', RefreshCw],
  ['branches', 'Branches', Store],
].filter(([k]) => isTabShown(k))

const move = (list, i, d) => {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const n = [...list]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

// Everything edited on this page. The page layouts are the App builder's.
const settingsOf = ({ home: _home, pages: _pages, banner: _banner, ...settings }) => settings
const restore = (kept) => ({ ...kept, ...withControlDefaults(kept) })

export default function Settings() {
  const { data, isLoading } = useAppSettings()
  const { data: colData } = useCollections()
  const published = useMemo(() => (data?.config ? settingsOf(data.config) : undefined), [data])
  const { value: cfg, set: setCfg, discard, saved, unsaved, outdated } = useUnsaved('settings', published, restore)
  const save = useSaveAppSettings(saved)
  const navigate = useNavigate()
  const hash = useLocation().hash.slice(1)
  const tab = TABS.some(([k]) => k === hash) ? hash : TABS[0][0]
  const collections = colData?.collections ?? []

  const problems = useMemo(() => (cfg ? controlProblems(cfg) : []), [cfg])

  if (isLoading || !cfg) return <p className="py-10 text-center text-[13px] text-neutral-400">Loading settings…</p>

  // set('store', { ordersOpen: false }) merges into an object group; set('menu', [...]) replaces a list.
  const set = (group, v) => setCfg((c) => ({ ...c, [group]: Array.isArray(v) || typeof v !== 'object' ? v : { ...c[group], ...v } }))
  const choose = (k) => navigate(`#${k}`, { replace: true })
  const p = { cfg, set, collections }

  return (
    <AppPages.Provider value={data.config.pages.custom}>
    <div className="flex flex-col gap-4 pb-16">
      <PageHeader title="App settings" demo={data.demo} subtitle="Controls the Black Petals app. Products, prices and orders come from Shopify; everything else is set here.">
        {!unsaved && <span className="text-[12px] text-neutral-500">Everything is published</span>}
      </PageHeader>

      {!cfg.store.ordersOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[12px] text-rose-800">
          <PauseCircle size={15} /> Orders are paused{unsaved ? ' (once published)' : ''}. Customers can browse but not check out.
        </div>
      )}
      {unsaved && problems.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[12px] text-amber-900">
          <b className="font-medium">Fix before publishing:</b> {problems.join(' · ')}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="fade-x no-scrollbar flex gap-1 overflow-x-auto lg:sticky lg:top-4 lg:flex-col lg:overflow-visible">
          {TABS.map(([k, label, Icon]) => (
            <button
              key={k}
              onClick={() => choose(k)}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] transition ${tab === k ? 'border border-black/5 bg-white font-medium shadow-sm' : 'text-neutral-600 hover:bg-white/60'}`}
            >
              <Icon size={15} className="text-neutral-500" /> {label}
            </button>
          ))}
          <Link to="/" className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] text-neutral-600 hover:bg-white/60 lg:mt-2 lg:border-t lg:border-black/5 lg:pt-3">
            <LayoutTemplate size={15} className="text-neutral-500" /> App builder <ArrowRight size={12} className="text-neutral-400" />
          </Link>
        </nav>

        <div className="flex min-w-0 flex-col gap-4">
          {tab === 'ordering' && <Ordering {...p} />}
          {tab === 'menu' && <MenuTab {...p} />}
          {tab === 'collections' && <CollectionsTab {...p} />}
          {tab === 'product' && <ProductTab {...p} />}
          {tab === 'texts' && <TextsTab {...p} />}
          {tab === 'support' && <SupportTab {...p} />}
          {tab === 'updates' && <UpdatesTab {...p} />}
          {tab === 'branches' && <BranchesTab {...p} />}
        </div>
      </div>

      {unsaved && (
        <UnsavedBar
          title="Unsaved changes in App settings"
          note="Kept on this computer while you use other pages. Customers don’t see them until you publish."
          warning={outdated && 'The published settings changed after you started. Publishing replaces them with yours.'}
          blocked={problems[0]}
          publishing={save.isPending}
          onPublish={() => save.mutate(cfg)}
          onDiscard={() => confirm('Discard all unsaved changes in App settings?') && discard()}
        />
      )}
    </div>
    </AppPages.Provider>
  )
}

// ---------------------------------------------------------------- Ordering

function Ordering({ cfg, set }) {
  const s = cfg.store
  const [newSlot, setNewSlot] = useState('')
  const [block, setBlock] = useState({ date: '', reason: '' })
  const slots = (fn) => set('timeSlots', fn(cfg.timeSlots))
  const today = new Date().toLocaleDateString('en-CA')
  return (
    <>
      {isShown('pauseOrders') && (
        <Card title="Taking orders" hint="Pause orders for holidays or when the shops are full. Customers can still browse.">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel px-4 py-3">
            <div>
              <div className="text-[13px] font-medium">{s.ordersOpen ? 'Orders are open' : 'Orders are paused'}</div>
              <div className="text-[12px] text-neutral-500">{s.ordersOpen ? 'Customers can check out as normal.' : 'The checkout button is turned off and this message is shown.'}</div>
            </div>
            <Toggle checked={s.ordersOpen} onChange={(v) => set('store', { ordersOpen: v })} label="Accept orders" />
          </div>
          {!s.ordersOpen && (
            <Field label="Message customers see">
              <textarea className="input min-h-[70px]" maxLength={160} value={s.closedMessage} onChange={(e) => set('store', { closedMessage: e.target.value })} />
            </Field>
          )}
        </Card>
      )}

      {isShown('deliveryDates') && (
        <Card title="Delivery dates" hint="Which days customers can pick at checkout.">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="How many days ahead">
              <input type="number" min={1} max={60} className="input num" value={s.daysAhead} onChange={(e) => set('store', { daysAhead: Number(e.target.value) })} />
            </Field>
            <Field label="Same-day orders">
              <select className="input" value={s.sameDayEnabled ? 'yes' : 'no'} onChange={(e) => set('store', { sameDayEnabled: e.target.value === 'yes' })}>
                <option value="yes">Allowed</option>
                <option value="no">Not allowed (from tomorrow)</option>
              </select>
            </Field>
            <Field label="Same-day cutoff (UAE time)">
              <input type="time" disabled={!s.sameDayEnabled} className="input num disabled:opacity-40" value={s.sameDayCutoff} onChange={(e) => set('store', { sameDayCutoff: e.target.value })} />
            </Field>
          </div>
          <p className="text-[12px] text-neutral-500">
            {s.sameDayEnabled ? (s.sameDayCutoff ? `After ${s.sameDayCutoff}, "Today" is no longer offered.` : 'Today can be chosen at any time of day.') : 'The earliest date is tomorrow.'}
          </p>

          <div className="eyebrow mt-2">Closed dates (holidays, fully booked)</div>
          {s.blockedDates.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {[...s.blockedDates].sort((a, b) => a.date.localeCompare(b.date)).map((b) => (
                <li key={b.date} className={`flex items-center gap-1.5 rounded-full border border-black/10 bg-white py-1 pl-3 pr-1 text-[12px] ${b.date < today ? 'opacity-50' : ''}`}>
                  <span className="num">{b.date}</span>
                  {b.reason && <span className="text-neutral-500">· {b.reason}</span>}
                  <IconBtn title="Remove" onClick={() => set('store', { blockedDates: s.blockedDates.filter((x) => x.date !== b.date) })}><X size={12} /></IconBtn>
                </li>
              ))}
            </ul>
          )}
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!block.date || s.blockedDates.some((x) => x.date === block.date)) return
              set('store', { blockedDates: [...s.blockedDates, { date: block.date, reason: block.reason.trim() }] })
              setBlock({ date: '', reason: '' })
            }}
          >
            <input type="date" min={today} className="input num" value={block.date} onChange={(e) => setBlock((b) => ({ ...b, date: e.target.value }))} />
            <input className="input min-w-[160px] flex-1" maxLength={40} placeholder="Reason (optional), e.g. Eid holiday" value={block.reason} onChange={(e) => setBlock((b) => ({ ...b, reason: e.target.value }))} />
            <button disabled={!block.date} className="flex items-center gap-1 rounded-lg border border-black/10 bg-white px-3 text-[12px] disabled:opacity-40"><Plus size={13} />Close date</button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {isShown('timeSlots') && (
          <Card title="Delivery & pickup time slots">
            <ul className="flex flex-col gap-1.5">
              {cfg.timeSlots.map((x, i) => (
                <li key={i} className="flex items-center gap-2">
                  <input className="input num flex-1" value={x} onChange={(e) => slots((l) => l.map((y, j) => (j === i ? e.target.value : y)))} />
                  <IconBtn title="Move up" disabled={i === 0} onClick={() => slots((l) => move(l, i, -1))}><ArrowUp size={13} /></IconBtn>
                  <IconBtn title="Remove" danger disabled={cfg.timeSlots.length === 1} onClick={() => slots((l) => l.filter((_, j) => j !== i))}><Trash2 size={13} /></IconBtn>
                </li>
              ))}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); if (newSlot.trim()) { slots((l) => [...l, newSlot.trim()]); setNewSlot('') } }} className="flex gap-2">
              <input className="input num flex-1" value={newSlot} onChange={(e) => setNewSlot(e.target.value)} placeholder="9 PM – 12 AM" />
              <button className="flex items-center gap-1 rounded-lg border border-black/10 bg-white px-3 text-[12px]"><Plus size={13} />Add</button>
            </form>
          </Card>
        )}

        {isShown('deliveryAreas') && (
          <Card title="Where we deliver" action={<Toggle checked={cfg.pickupEnabled} onChange={(v) => set('pickupEnabled', v)} label="Allow pickup" />}>
            <p className="text-[12px] text-neutral-500">Emirates customers can choose for delivery.</p>
            <div className="grid grid-cols-2 gap-1.5">
              {EMIRATES.map((em) => (
                <label key={em} className="flex items-center gap-2 rounded-lg border border-black/5 bg-panel px-2.5 py-2 text-[13px]">
                  <input
                    type="checkbox"
                    checked={cfg.emirates.includes(em)}
                    onChange={(e) => set('emirates', e.target.checked ? EMIRATES.filter((x) => cfg.emirates.includes(x) || x === em) : cfg.emirates.filter((x) => x !== em))}
                  />
                  {em}
                </label>
              ))}
            </div>
          </Card>
        )}
      </div>

      {isShown('cartCheckout') && (
        <Card title="Cart & checkout">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label='Delivery line in the cart (e.g. "FREE" or "At checkout")'>
              <input className="input" maxLength={20} value={s.cartDeliveryLabel} onChange={(e) => set('store', { cartDeliveryLabel: e.target.value })} />
            </Field>
            <div className="flex items-end pb-2"><Toggle checked={s.couponsEnabled} onChange={(v) => set('store', { couponsEnabled: v })} label="Show the discount code box in the cart" /></div>
          </div>
          <Field label="Note under the checkout summary">
            <input className="input" maxLength={140} value={s.checkoutNote} onChange={(e) => set('store', { checkoutNote: e.target.value })} />
          </Field>
        </Card>
      )}
    </>
  )
}

// ---------------------------------------------------------------- Menu & shortcuts

const BUILT_IN_MENU = ['home', 'occasion', 'seasonal', 'categories', 'cart', 'deals', 'orders', 'trackorder', 'receipt', 'wishlist', 'settings', 'help']

function MenuTab({ cfg, set, collections }) {
  const menu = cfg.menu
  const qa = cfg.quickActions
  const setItem = (i, patch) => set('menu', menu.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  const setQa = (i, patch) => set('quickActions', qa.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  return (
    <>
      <Card title="Side menu" hint="The ☰ menu on the home screen, top to bottom. Items set to “Nothing” do nothing when tapped. Hide them until they're ready.">
        <ul className="flex flex-col gap-2">
          {menu.map((m, i) => (
            <Row
              key={m.id}
              enabled={m.enabled}
              onToggle={(v) => setItem(i, { enabled: v })}
              onUp={i > 0 && (() => set('menu', move(menu, i, -1)))}
              onDown={i < menu.length - 1 && (() => set('menu', move(menu, i, 1)))}
              onRemove={!BUILT_IN_MENU.includes(m.id) && (() => set('menu', menu.filter((_, j) => j !== i)))}
            >
              <div className="grid flex-1 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_130px_90px] 2xl:grid-cols-[minmax(0,1fr)_120px_80px_minmax(0,1.5fr)]">
                <input className="input" maxLength={28} value={m.label} onChange={(e) => setItem(i, { label: e.target.value })} aria-label="Label" />
                <IconSelect value={m.icon} onChange={(icon) => setItem(i, { icon })} />
                <input className="input uppercase" maxLength={6} value={m.badge} onChange={(e) => setItem(i, { badge: e.target.value.toUpperCase() })} placeholder="Badge" aria-label="Badge" />
                {m.id !== 'home' ? (
                  <div className="sm:col-span-3 2xl:col-span-1"><LinkInput value={m.link} onChange={(link) => setItem(i, { link })} collections={collections} /></div>
                ) : (
                  <p className="self-center text-[11px] text-neutral-500 sm:col-span-3 2xl:col-span-1">Closes the menu and stays on the home screen.</p>
                )}
              </div>
            </Row>
          ))}
        </ul>
        <AddButton onClick={() => set('menu', [...menu, { id: uidc('menu'), icon: 'local-florist', label: 'New item', enabled: true, badge: '', link: { type: 'collection', value: collections[0]?.handle ?? '' } }])}>Add menu item</AddButton>
      </Card>

      <Card title="Quick actions" hint="The colourful shortcut cards on the home screen. Show or hide the whole row in the App builder.">
        <ul className="flex flex-col gap-2">
          {qa.map((q, i) => (
            <Row
              key={q.id}
              enabled={q.enabled}
              onToggle={(v) => setQa(i, { enabled: v })}
              onUp={i > 0 && (() => set('quickActions', move(qa, i, -1)))}
              onDown={i < qa.length - 1 && (() => set('quickActions', move(qa, i, 1)))}
              onRemove={() => set('quickActions', qa.filter((_, j) => j !== i))}
              lead={<span className="grid size-10 shrink-0 place-items-center rounded-xl text-[9px] font-bold leading-tight text-white" style={{ background: `linear-gradient(135deg, ${q.colors[0]}, ${q.colors[1]})` }}>{q.label.slice(0, 8)}</span>}
            >
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                <input className="input" maxLength={22} value={q.label} onChange={(e) => setQa(i, { label: e.target.value })} aria-label="Label" />
                <input className="input" maxLength={22} value={q.subtitle} onChange={(e) => setQa(i, { subtitle: e.target.value })} placeholder="Small text (optional)" aria-label="Small text" />
                <IconSelect value={q.icon} onChange={(icon) => setQa(i, { icon })} />
                <div className="flex flex-wrap items-center gap-1.5">
                  {GRADIENTS.map((g) => (
                    <button key={g.join()} type="button" onClick={() => setQa(i, { colors: g })} aria-label={`Colour ${g[0]}`} className={`size-7 rounded-full border-2 ${q.colors[0] === g[0] ? 'border-lime-deep ring-2 ring-ink' : 'border-white shadow-sm'}`} style={{ background: `linear-gradient(135deg, ${g[0]}, ${g[1]})` }} />
                  ))}
                </div>
                <div className="sm:col-span-2"><LinkInput value={q.link} onChange={(link) => setQa(i, { link })} collections={collections} /></div>
              </div>
            </Row>
          ))}
        </ul>
        <AddButton onClick={() => set('quickActions', [...qa, { id: uidc('qa'), icon: 'local-florist', label: 'New shortcut', subtitle: '', colors: GRADIENTS[qa.length % GRADIENTS.length], enabled: true, link: { type: 'none' } }])}>Add quick action</AddButton>
      </Card>
    </>
  )
}

// ---------------------------------------------------------------- Collections

function CollectionsTab({ cfg, set, collections }) {
  const c = cfg.collections
  const setC = (patch) => set('collections', patch)
  const title = (h) => collections.find((x) => x.handle === h)?.title
  return (
    <>
      <Card title="Category tabs" hint='The tabs next to "All" on the Categories screen, in order. Ticked collections show in the app; drag to change the order.'>
        <CollectionPicker label="Category tabs" startOpen handles={c.categoryTabs} onChange={(categoryTabs) => setC({ categoryTabs })} />
      </Card>

      {[['occasionGroups', 'Shop by occasion', 'Groups on the “Shop by Occasion” screen. Drag groups and collections to change their order.'], ['seasonalGroups', 'Seasonal collections', 'Groups on the “Seasonal Collections” screen. Drag groups and collections to change their order.']].map(([key, label, hint]) => (
        <Card key={key} title={label} hint={hint}>
          <GroupList groups={c[key]} onChange={(groups) => setC({ [key]: groups })} />
        </Card>
      ))}

      <Card title="Short names" hint="Show a shorter name in the app when a Shopify collection title is long.">
        <ul className="flex flex-col gap-1.5">
          {Object.entries(c.nameOverrides).map(([h, name]) => (
            <li key={h} className="flex items-center gap-2">
              <span className="w-[45%] truncate text-[12px] text-neutral-500" title={h}>{title(h) || h}</span>
              <span className="text-neutral-300">→</span>
              <input className="input min-w-0 flex-1" maxLength={30} value={name} onChange={(e) => setC({ nameOverrides: { ...c.nameOverrides, [h]: e.target.value } })} />
              <IconBtn title="Remove" danger onClick={() => { const n = { ...c.nameOverrides }; delete n[h]; setC({ nameOverrides: n }) }}><Trash2 size={12} /></IconBtn>
            </li>
          ))}
        </ul>
        <CollectionSelect
          placeholder="+ Shorten another collection's name…"
          collections={collections.filter((x) => !(x.handle in c.nameOverrides))}
          onPick={(h) => setC({ nameOverrides: { ...c.nameOverrides, [h]: title(h) || h } })}
        />
      </Card>
    </>
  )
}

function GroupList({ groups, onChange }) {
  const sensors = useDragSensors()
  // Groups have no id of their own. These follow each group while it is moved.
  const [ids, setIds] = useState(() => groups.map(() => uidc('group')))
  if (ids.length !== groups.length) setIds(groups.map(() => uidc('group')))

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const [from, to] = [ids.indexOf(active.id), ids.indexOf(over.id)]
    setIds(arrayMove(ids, from, to))
    onChange(arrayMove(groups, from, to))
  }
  const remove = (i) => {
    if (!confirm(`Remove the “${groups[i].title}” group?`)) return
    setIds(ids.toSpliced(i, 1))
    onChange(groups.toSpliced(i, 1))
  }
  const add = () => {
    setIds([...ids, uidc('group')])
    onChange([...groups, { title: 'New group', handles: [] }])
  }
  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {groups.map((g, i) => (
            <Group key={ids[i] ?? i} id={ids[i] ?? i} group={g} onChange={(patch) => onChange(groups.with(i, { ...g, ...patch }))} onRemove={() => remove(i)} />
          ))}
        </SortableContext>
      </DndContext>
      <AddButton onClick={add}>Add group</AddButton>
    </>
  )
}

function Group({ id, group, onChange, onRemove }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id })
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`rounded-xl border border-black/5 bg-panel p-3 ${isDragging ? 'relative z-10 shadow-lg' : ''}`}>
      <div className="mb-2 flex items-center gap-1.5">
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Drag the ${group.title} group`} title="Drag to move" className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center text-neutral-400 hover:text-ink active:cursor-grabbing">
          <GripVertical size={15} />
        </button>
        <input className="input min-w-0 flex-1" maxLength={30} value={group.title} onChange={(e) => onChange({ title: e.target.value })} aria-label="Group title" />
        <IconBtn title="Remove group" danger onClick={onRemove}><Trash2 size={12} /></IconBtn>
      </div>
      <CollectionPicker label={group.title} handles={group.handles} onChange={(handles) => onChange({ handles })} />
    </div>
  )
}

function CollectionSelect({ collections, onPick, placeholder }) {
  return (
    <select className="input" value="" onChange={(e) => e.target.value && onPick(e.target.value)}>
      <option value="">{placeholder}</option>
      {collections.map((c) => <option key={c.handle} value={c.handle}>{c.title}</option>)}
    </select>
  )
}

// ---------------------------------------------------------------- Product & cart

function ProductTab({ cfg, set, collections }) {
  const p = cfg.product
  const setP = (patch) => set('product', patch)
  return (
    <>
      <Card title="Add-ons" hint="Extras like balloons, offered on the product page and in the cart. They are the products of one Shopify collection." action={<Toggle checked={p.addOnsEnabled} onChange={(v) => setP({ addOnsEnabled: v })} label="Offer add-ons" />}>
        <div className={`grid gap-3 sm:grid-cols-3 ${p.addOnsEnabled ? '' : 'pointer-events-none opacity-40'}`}>
          <Field label="Add-ons collection">
            <select className="input" value={p.addOnsCollection} onChange={(e) => setP({ addOnsCollection: e.target.value })}>
              {!collections.some((c) => c.handle === p.addOnsCollection) && <option value={p.addOnsCollection}>{p.addOnsCollection || 'Choose…'}</option>}
              {collections.map((c) => <option key={c.handle} value={c.handle}>{c.title}</option>)}
            </select>
          </Field>
          <Field label="Title on product page"><input className="input" maxLength={30} value={p.addOnsTitle} onChange={(e) => setP({ addOnsTitle: e.target.value })} /></Field>
          <Field label="Title in cart"><input className="input" maxLength={30} value={p.cartAddOnsTitle} onChange={(e) => setP({ cartAddOnsTitle: e.target.value })} /></Field>
        </div>
      </Card>

      <Card title="Product page">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label='Shipping label under the price (empty = hidden)'><input className="input" maxLength={24} value={p.shippingLabel} onChange={(e) => setP({ shippingLabel: e.target.value })} /></Field>
          <div className="flex flex-col justify-end gap-1 pb-1">
            <Toggle checked={p.showRating} onChange={(v) => setP({ showRating: v })} label="Show star rating" />
            {p.showRating && <span className="text-[11px] text-amber-700">The app has no real reviews yet, so this shows 4.8 for every product. Consider hiding it.</span>}
          </div>
        </div>
      </Card>

      {isShown('cardMessage') && (
        <Card title="Card message" hint="The personal message customers write for the gift card." action={<Toggle checked={p.messageEnabled} onChange={(v) => setP({ messageEnabled: v })} label="Allow card message" />}>
          <Field label="Longest message (characters)">
            <input type="number" min={20} max={1000} disabled={!p.messageEnabled} className="input num w-40 disabled:opacity-40" value={p.messageMaxLength} onChange={(e) => setP({ messageMaxLength: Number(e.target.value) })} />
          </Field>
        </Card>
      )}
    </>
  )
}

// ---------------------------------------------------------------- Texts, support, updates, branches

function TextsTab({ cfg, set }) {
  const b = cfg.brand
  const f = (k, label, max = 40) => (
    <Field label={label}><input className="input" maxLength={max} value={b[k]} onChange={(e) => set('brand', { [k]: e.target.value })} /></Field>
  )
  return (
    <Card title="Texts in the app" hint="Words customers see on the opening screens and the home screen.">
      <div className="grid gap-3 sm:grid-cols-2">
        {f('appName', 'App name (home header, menu)', 24)}
        {f('headerLocation', 'Location under the name (home header)', 24)}
        {f('drawerTagline', 'Menu tagline')}
        {f('splashTagline', 'Opening screen tagline')}
        {f('splashLoading', 'Opening screen loading text')}
        {f('signinTagline', 'Sign-in screen tagline', 60)}
      </div>
    </Card>
  )
}

function SupportTab({ cfg, set }) {
  const s = cfg.support
  const f = (k, label, placeholder, cls = '') => (
    <Field label={label}><input className={`input ${cls}`} value={s[k]} placeholder={placeholder} onChange={(e) => set('support', { [k]: e.target.value.trim() })} /></Field>
  )
  return (
    <>
      <Card title="Contact" hint='Shown in My Account and used by "Contact us" links and the Help & Support menu item. Leave a field empty to hide it.'>
        <div className="grid gap-3 sm:grid-cols-2">
          {f('whatsapp', 'WhatsApp number (with country code, digits only)', '9715XXXXXXXX', 'num')}
          {f('phone', 'Phone number', '+9715XXXXXXXX', 'num')}
          {f('email', 'Email', 'name@example.com')}
          {f('instagram', 'Instagram username', 'yourshop')}
        </div>
      </Card>
      <Card title="Legal links" hint="Opened from My Account.">
        <div className="grid gap-3 sm:grid-cols-2">
          {f('privacyUrl', 'Privacy policy', 'https://…')}
          {f('termsUrl', 'Terms of service (optional)', 'https://…')}
        </div>
      </Card>
    </>
  )
}

function UpdatesTab({ cfg, set }) {
  const u = cfg.updates
  const f = (k, label, placeholder) => (
    <Field label={label}><input className="input" value={u[k]} placeholder={placeholder} onChange={(e) => set('updates', { [k]: e.target.value.trim() })} /></Field>
  )
  return (
    <Card title="Ask customers to update" hint="Small fixes reach phones automatically. When a new store version is required (for example 1.2.0 for pickup), set it here: older versions show a full-screen “Please update” message.">
      <div className="grid gap-3 sm:grid-cols-2">
        {f('minVersion', 'Oldest version allowed (empty = no limit)', '1.2.0')}
        <div />
        {f('iosUrl', 'App Store link', 'https://apps.apple.com/…')}
        {f('androidUrl', 'Google Play link', 'https://play.google.com/store/apps/details?id=…')}
      </div>
      <Field label="Message">
        <textarea className="input min-h-[60px]" maxLength={160} value={u.message} onChange={(e) => set('updates', { message: e.target.value })} />
      </Field>
      <p className="text-[11px] text-neutral-500">Versions before 1.2.0 can't read this setting. Only set a version that is already live in both stores, or customers will be stuck.</p>
    </Card>
  )
}

function BranchesTab({ cfg, set }) {
  const branch = (i, k, v) => set('branches', cfg.branches.map((b, j) => (j === i ? { ...b, [k]: v } : b)))
  return (
    <Card title="Branches shown in the app" hint="Name, phone and hours appear in the pickup list and order tracking. Map positions come from each shop's Plus Code.">
      <div className="no-scrollbar overflow-x-auto">
        <table className="w-full min-w-[640px] text-[12px]">
          <thead><tr className="eyebrow text-left"><th className="py-2 font-normal">Shop</th><th className="py-2 font-normal">Phone</th><th className="py-2 font-normal">Hours</th><th className="py-2 font-normal">Map position</th></tr></thead>
          <tbody className="divide-y divide-black/5">
            {cfg.branches.map((b, i) => (
              <tr key={b.id}>
                <td className="py-1.5 pr-2"><input className="input w-full" value={b.name} onChange={(e) => branch(i, 'name', e.target.value)} /></td>
                <td className="py-1.5 pr-2"><input className="input num w-full" value={b.phone} onChange={(e) => branch(i, 'phone', e.target.value)} /></td>
                <td className="py-1.5 pr-2"><input className="input w-full" value={b.hours} onChange={(e) => branch(i, 'hours', e.target.value)} /></td>
                <td className="num whitespace-nowrap py-1.5 text-neutral-500">{b.lat.toFixed(4)}, {b.lng.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------- building blocks

function Card({ title, hint, action, children }) {
  return (
    <section className="card flex min-w-0 flex-col gap-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-medium">{title}</h2>
          {hint && <p className="text-[12px] text-neutral-500">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function Row({ enabled, onToggle, onUp, onDown, onRemove, lead, children }) {
  return (
    <li className={`flex items-start gap-2 rounded-xl border border-black/5 bg-panel/60 p-2.5 ${enabled ? '' : 'opacity-60'}`}>
      {lead}
      {children}
      <div className="flex shrink-0 flex-col items-center gap-0.5 sm:flex-row">
        <IconBtn title={enabled ? 'Hide in app' : 'Show in app'} onClick={() => onToggle(!enabled)}>{enabled ? <Eye size={13} /> : <EyeOff size={13} />}</IconBtn>
        <IconBtn title="Move up" disabled={!onUp} onClick={() => onUp && onUp()}><ArrowUp size={13} /></IconBtn>
        <IconBtn title="Move down" disabled={!onDown} onClick={() => onDown && onDown()}><ArrowDown size={13} /></IconBtn>
        {onRemove && <IconBtn title="Remove" danger onClick={onRemove}><Trash2 size={13} /></IconBtn>}
      </div>
    </li>
  )
}

function IconSelect({ value, onChange }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Icon">
      {!APP_ICONS.some(([v]) => v === value) && <option value={value}>{value}</option>}
      {APP_ICONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  )
}
