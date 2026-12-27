// The settings sections of the menu: everything in the app that is not a page layout or from Shopify.
// Read by the app (lib/appConfig.ts) the next time it opens. Names and places are in config/menu.js.
import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Trash2, ArrowUp, X, PauseCircle, GripVertical } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import Toggle from '../components/Toggle'
import { Field } from '../components/Field'
import { AppPages, LinkInput, IconBtn, AddButton } from '../components/AppFields'
import ButtonSettings from '../components/ButtonSettings'
import SideMenuLook from '../components/SideMenuLook'
import HomeTopSettings from '../components/HomeTopSettings'
import ColumnSettings from '../components/ColumnSettings'
import CollectionPicker from '../components/CollectionPicker'
import UnsavedBar from '../components/UnsavedBar'
import { useSaveAppSettings, useCollections } from '../lib/queries'
import { useSettingsEdits } from '../lib/edits'
import { useDragSensors } from '../lib/drag'
import { EMIRATES } from '../config/appContract'
import { settingFor } from '../config/menu'
import { isShown } from '../config/hiddenFeatures'
import { ALL_TAB_SORTS, BALLOONS } from '../shared/allTab'
import { APP_ICONS, GRADIENTS, addOnsFrom, controlProblems, uidc } from '../shared/appControls'

const move = (list, i, d) => {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const n = [...list]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

const EDITORS = {
  ordering: Ordering,
  'home-top': HomeTopSettings,
  menu: SideMenu,
  shortcuts: Shortcuts,
  'category-tabs': CategoryTabs,
  'all-tab': AllTabOrder,
  occasions: Occasions,
  columns: ColumnSettings,
  names: CollectionNames,
  buttons: ButtonSettings,
  texts: Texts,
  product: ProductExtras,
  support: Support,
  branches: Branches,
  updates: UpdateMessage,
}

export default function Settings() {
  const { value: cfg, set: setCfg, discard, saved, unsaved, outdated, data, loading, changed } = useSettingsEdits()
  const { data: colData } = useCollections()
  const save = useSaveAppSettings(saved)
  const section = settingFor(useLocation().hash)
  const Editor = EDITORS[section.key]
  const collections = colData?.collections ?? []

  const problems = useMemo(() => (cfg ? controlProblems(cfg) : []), [cfg])

  if (loading) return <p className="py-10 text-center text-[13px] text-neutral-400">Loading settings…</p>

  // set('store', { ordersOpen: false }) merges into an object group; set('menu', [...]) replaces a list.
  const set = (group, v) => setCfg((c) => ({ ...c, [group]: Array.isArray(v) || typeof v !== 'object' ? v : { ...c[group], ...v } }))

  return (
    <AppPages.Provider value={data.config.pages.custom}>
    <div className="flex flex-col gap-4 pb-16">
      <PageHeader group={section.group} title={section.label} where={section.where} demo={data.demo}>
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

      <Editor key={section.key} cfg={cfg} set={set} collections={collections} />

      {unsaved && (
        <UnsavedBar
          title={changed.length ? `Not published yet: ${changed.map((c) => c.label).join(', ')}` : 'Changes not published yet'}
          note="Kept on this computer while you use other pages. Customers don’t see them until you publish."
          warning={outdated && 'The published settings changed after you started. Publishing replaces them with yours.'}
          blocked={problems[0]}
          publishing={save.isPending}
          onPublish={() => save.mutate(cfg)}
          onDiscard={() => confirm(`Discard your changes in ${changed.map((c) => c.label).join(', ') || 'the settings'}?`) && discard()}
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

// ---------------------------------------------------------------- Menus & lists

const BUILT_IN_MENU = ['home', 'occasion', 'seasonal', 'categories', 'cart', 'deals', 'orders', 'trackorder', 'receipt', 'wishlist', 'settings', 'help']

// The app leaves out anything that opens nothing. Home and Wishlist work without a link.
const opensNothing = (item) => item.link.type === 'none' && item.id !== 'home' && item.id !== 'wishlist'

function SideMenu({ cfg, set, collections }) {
  const menu = cfg.menu
  const setItem = (i, patch) => set('menu', menu.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  return (
    <>
    <SideMenuLook cfg={cfg} set={set} />
    <Card title="Items in the menu" hint="Same order as in the app. Drag to move.">
      <SortableRows items={menu} onChange={(list) => set('menu', list)}>
        {menu.map((m, i) => (
          <Row
            key={m.id}
            id={m.id}
            name={m.label}
            enabled={m.enabled}
            noLink={opensNothing(m)}
            onToggle={(v) => setItem(i, { enabled: v })}
            onRemove={!BUILT_IN_MENU.includes(m.id) && (() => set('menu', menu.filter((_, j) => j !== i)))}
          >
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_130px_110px] 2xl:grid-cols-[minmax(0,1fr)_130px_110px_minmax(0,1.5fr)]">
              <Field label="Name"><input className="input" maxLength={28} value={m.label} onChange={(e) => setItem(i, { label: e.target.value })} /></Field>
              <Field label="Icon"><IconSelect value={m.icon} onChange={(icon) => setItem(i, { icon })} /></Field>
              <Field label="Tag (optional)"><input className="input uppercase placeholder:normal-case" maxLength={6} value={m.badge} onChange={(e) => setItem(i, { badge: e.target.value.toUpperCase() })} placeholder="e.g. NEW" /></Field>
              {m.id === 'home' ? (
                <p className="text-[12px] text-neutral-500 sm:col-span-3 2xl:col-span-1 2xl:self-end 2xl:pb-2.5">Closes the menu and stays on the home page.</p>
              ) : (
                <div className="sm:col-span-3 2xl:col-span-1">
                  <LinkInput value={m.link} onChange={(link) => setItem(i, { link })} collections={collections} />
                  {m.id === 'wishlist' && m.link.type === 'none' && <p className="mt-1 text-[12px] text-neutral-500">Opens the customer’s wishlist unless you choose something else.</p>}
                </div>
              )}
            </div>
          </Row>
        ))}
      </SortableRows>
      <AddButton onClick={() => set('menu', [...menu, { id: uidc('menu'), icon: 'local-florist', label: 'New item', enabled: true, badge: '', link: { type: 'collection', value: collections[0]?.handle ?? '' } }])}>Add menu item</AddButton>
    </Card>
    </>
  )
}

function Shortcuts({ cfg, set, collections }) {
  const qa = cfg.quickActions
  const setQa = (i, patch) => set('quickActions', qa.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  return (
    <Card title="Cards in the row" hint="Same order as in the app. Drag to move. To move or hide the whole row, open Home page in the menu.">
      <SortableRows items={qa} onChange={(list) => set('quickActions', list)}>
        {qa.map((q, i) => (
          <Row
            key={q.id}
            id={q.id}
            name={q.label}
            enabled={q.enabled}
            noLink={q.link.type === 'none'}
            onToggle={(v) => setQa(i, { enabled: v })}
            onRemove={() => set('quickActions', qa.filter((_, j) => j !== i))}
            color={q.colors}
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Name"><input className="input" maxLength={22} value={q.label} onChange={(e) => setQa(i, { label: e.target.value })} /></Field>
              <Field label="Small text under the name (optional)"><input className="input" maxLength={22} value={q.subtitle} onChange={(e) => setQa(i, { subtitle: e.target.value })} /></Field>
              <Field label="Icon"><IconSelect value={q.icon} onChange={(icon) => setQa(i, { icon })} /></Field>
              <div role="group" aria-label="Card colour" className="flex flex-col gap-1 text-[12px] text-neutral-500">
                Card colour
                <div className="flex flex-wrap items-center gap-1.5 py-1">
                  {GRADIENTS.map((g) => (
                    <button key={g.join()} type="button" onClick={() => setQa(i, { colors: g })} aria-pressed={q.colors[0] === g[0]} aria-label={`Colour ${g[0]}`} className={`size-7 rounded-full border-2 ${q.colors[0] === g[0] ? 'border-lime-deep ring-2 ring-ink' : 'border-white shadow-sm'}`} style={{ background: `linear-gradient(135deg, ${g[0]}, ${g[1]})` }} />
                  ))}
                </div>
              </div>
              <LinkInput value={q.link} onChange={(link) => setQa(i, { link })} collections={collections} />
            </div>
          </Row>
        ))}
      </SortableRows>
      <AddButton onClick={() => set('quickActions', [...qa, { id: uidc('qa'), icon: 'local-florist', label: 'New card', subtitle: '', colors: GRADIENTS[qa.length % GRADIENTS.length], enabled: true, link: { type: 'none' } }])}>Add quick action card</AddButton>
    </Card>
  )
}

function CategoryTabs({ cfg, set }) {
  return (
    <Card title="Tabs, in order" hint="Ticked collections show in the app. Drag to change the order.">
      <CollectionPicker label="Category tabs" startOpen handles={cfg.collections.categoryTabs} onChange={(categoryTabs) => set('collections', { categoryTabs })} />
    </Card>
  )
}

function AllTabOrder({ cfg, set }) {
  const { allTab } = cfg.collections
  const change = (patch) => set('collections', { allTab: { ...allTab, ...patch } })
  return (
    <>
      <Card title="1. Show these collections first" hint="Products of the first collection come at the top, then the second, and so on. Drag to change the order. Leave it empty to skip this step.">
        <CollectionPicker label="Collections shown first" handles={allTab.first} onChange={(first) => change({ first })} />
      </Card>
      <Card title="2. Then all other products">
        <div className="max-w-[360px]">
          <Field label="In this order">
            <select className="input w-full" value={allTab.sort} onChange={(e) => change({ sort: e.target.value })}>
              {ALL_TAB_SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
        </div>
      </Card>
      <Card title="3. Balloons" hint="The Balloons collection, and every product with “balloon” in its name.">
        <Toggle checked={allTab.balloonsLast} onChange={(balloonsLast) => change({ balloonsLast })} label="Keep balloons at the very end" />
        {allTab.balloonsLast && allTab.first.includes(BALLOONS) && (
          <p className="text-[12px] text-amber-800">You also chose Balloons to show first. They stay at the end until you switch this off.</p>
        )}
      </Card>
    </>
  )
}

function Occasions({ cfg, set }) {
  const lists = [
    ['occasionGroups', '“Shop by Occasion” screen'],
    ['seasonalGroups', '“Seasonal Collections” screen'],
  ]
  return lists.map(([key, title]) => (
    <Card key={key} title={title} hint="Each group is a heading with collections under it. Drag groups and collections to change their order.">
      <GroupList groups={cfg.collections[key]} onChange={(groups) => set('collections', { [key]: groups })} />
    </Card>
  ))
}

function CollectionNames({ cfg, set, collections }) {
  const names = cfg.collections.nameOverrides
  const setNames = (nameOverrides) => set('collections', { nameOverrides })
  const title = (h) => collections.find((x) => x.handle === h)?.title
  return (
    <Card title="Shorter names" hint="When a Shopify collection name is too long, choose what the app shows instead. The name in Shopify stays the same.">
      {Object.keys(names).length > 0 && (
        <div className="flex items-center gap-2 text-[12px] text-neutral-500">
          <span className="w-[45%]">Name in Shopify</span>
          <span className="invisible">→</span>
          <span>Name in the app</span>
        </div>
      )}
      <ul className="flex flex-col gap-1.5">
        {Object.entries(names).map(([h, name]) => (
          <li key={h} className="flex items-center gap-2">
            <span className="w-[45%] truncate text-[13px] text-neutral-600" title={h}>{title(h) || h}</span>
            <span className="text-neutral-300">→</span>
            <input className="input min-w-0 flex-1" maxLength={30} value={name} aria-label={`Name in the app for ${title(h) || h}`} onChange={(e) => setNames({ ...names, [h]: e.target.value })} />
            <IconBtn title="Remove" danger onClick={() => { const n = { ...names }; delete n[h]; setNames(n) }}><Trash2 size={12} /></IconBtn>
          </li>
        ))}
      </ul>
      <CollectionSelect
        placeholder="+ Shorten another collection's name…"
        collections={collections.filter((x) => !(x.handle in names))}
        onPick={(h) => setNames({ ...names, [h]: title(h) || h })}
      />
    </Card>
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

// ---------------------------------------------------------------- Shop details

function ProductExtras({ cfg, set }) {
  const p = cfg.product
  const setP = (patch) => set('product', patch)
  return (
    <>
      <Card title="Add-ons" hint="Extras like balloons that customers can add to a bouquet. They are the products of the collections you tick. With more than one, customers switch between them with tabs." action={<Toggle checked={p.addOnsEnabled} onChange={(v) => setP({ addOnsEnabled: v })} label="Offer add-ons" />}>
        <div inert={!p.addOnsEnabled} className={`flex flex-col gap-4 ${p.addOnsEnabled ? '' : 'opacity-40'}`}>
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] text-neutral-500">Collections, in order. Drag to change the order.</span>
            <CollectionPicker label="Add-ons" startOpen handles={p.addOnsCollections} onChange={(handles) => setP(addOnsFrom(handles))} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Heading on the product page"><input className="input" maxLength={30} value={p.addOnsTitle} onChange={(e) => setP({ addOnsTitle: e.target.value })} /></Field>
            <Field label="Heading in the cart"><input className="input" maxLength={30} value={p.cartAddOnsTitle} onChange={(e) => setP({ cartAddOnsTitle: e.target.value })} /></Field>
          </div>
        </div>
      </Card>

      <Card title="Under the product name and price">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label='Label when delivery is free (empty = hidden)'><input className="input" maxLength={24} value={p.shippingLabel} onChange={(e) => setP({ shippingLabel: e.target.value })} /></Field>
          <div className="flex flex-col justify-end gap-1 pb-1">
            <Toggle checked={p.showRating} onChange={(v) => setP({ showRating: v })} label="Show star rating" />
            {p.showRating && <span className="text-[11px] text-neutral-500">Nothing shows yet: the app only shows stars for real reviews, and it doesn’t receive any.</span>}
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

function Texts({ cfg, set }) {
  const b = cfg.brand
  const f = (k, label, max = 40) => (
    <Field label={label}><input className="input" maxLength={max} value={b[k]} onChange={(e) => set('brand', { [k]: e.target.value })} /></Field>
  )
  return (
    <>
      <Card title="App name" hint="Shown on the opening screen, the sign-in screen, the home page and the side menu.">
        <div className="grid gap-3 sm:grid-cols-2">{f('appName', 'App name', 24)}</div>
      </Card>
      <Card title="Opening and sign-in screens">
        <div className="grid gap-3 sm:grid-cols-2">
          {f('splashTagline', 'Opening screen: line under the name')}
          {f('splashLoading', 'Opening screen: loading text')}
          {f('signinTagline', 'Sign-in screen: line under the name', 60)}
        </div>
      </Card>
      <Card title="Home page and side menu">
        <div className="grid gap-3 sm:grid-cols-2">
          {f('headerLocation', 'Home page: location under the name', 24)}
          {f('drawerTagline', 'Side menu: line under the name')}
        </div>
      </Card>
    </>
  )
}

function Support({ cfg, set }) {
  const s = cfg.support
  const f = (k, label, placeholder, cls = '') => (
    <Field label={label}><input className={`input ${cls}`} value={s[k]} placeholder={placeholder} onChange={(e) => set('support', { [k]: e.target.value.trim() })} /></Field>
  )
  return (
    <>
      <Card title="Contact" hint="Leave a field empty to hide it. “Contact us” opens WhatsApp, or the phone or email if there is no WhatsApp number.">
        <div className="grid gap-3 sm:grid-cols-2">
          {f('whatsapp', 'WhatsApp number (with country code, digits only)', '9715XXXXXXXX', 'num')}
          {f('phone', 'Phone number (also the call button on the home page)', '+9715XXXXXXXX', 'num')}
          {f('email', 'Email', 'name@example.com')}
          {f('instagram', 'Instagram username', 'yourshop')}
        </div>
      </Card>
      <Card title="Legal links" hint="Opened from “About” in My Account.">
        <div className="grid gap-3 sm:grid-cols-2">
          {f('privacyUrl', 'Privacy policy', 'https://…')}
          {f('termsUrl', 'Terms of service (optional)', 'https://…')}
        </div>
      </Card>
    </>
  )
}

function UpdateMessage({ cfg, set }) {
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

function Branches({ cfg, set }) {
  const branch = (i, k, v) => set('branches', cfg.branches.map((b, j) => (j === i ? { ...b, [k]: v } : b)))
  return (
    <Card title="Your shops" hint="Map positions come from each shop's Plus Code.">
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

function SortableRows({ items, onChange, children }) {
  const sensors = useDragSensors()
  const ids = items.map((x) => x.id)
  const onDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) onChange(arrayMove(items, ids.indexOf(active.id), ids.indexOf(over.id)))
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-2">{children}</ul>
      </SortableContext>
    </DndContext>
  )
}

function Row({ id, name, enabled, noLink, onToggle, onRemove, color, children }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id })
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`rounded-xl border border-black/5 bg-panel p-2.5 ${isDragging ? 'relative z-10 shadow-lg' : ''}`}>
      <div className="mb-2 flex items-center gap-2">
        <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Drag ${name}`} title="Drag to move" className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center text-neutral-400 hover:text-ink active:cursor-grabbing">
          <GripVertical size={15} />
        </button>
        {color && <span className="size-5 shrink-0 rounded-md" style={{ background: `linear-gradient(135deg, ${color[0]}, ${color[1]})` }} />}
        <span className={`min-w-0 flex-1 truncate text-[13px] font-medium ${enabled ? '' : 'text-neutral-500'}`}>{name || 'No name'}</span>
        <Toggle checked={enabled} onChange={onToggle} label="Show in app" />
        {onRemove && <IconBtn title="Remove" aria-label={`Remove ${name}`} danger onClick={onRemove}><Trash2 size={13} /></IconBtn>}
      </div>
      <div className="sm:pl-8">
        {enabled && noLink && <p className="mb-2 text-[12px] text-amber-800">Customers don’t see this yet because it opens nothing. Choose what it opens below.</p>}
        {children}
      </div>
    </li>
  )
}

function IconSelect({ value, onChange }) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {!APP_ICONS.some(([v]) => v === value) && <option value={value}>{value}</option>}
      {APP_ICONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  )
}
