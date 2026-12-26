// "App builder": the super admin builds the pages of the mobile app from sections, in any order.
// A draft is only seen here. Publishing puts it in the app config; the app shows it next time it opens.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Save, Plus, Undo2, X, Smartphone, History, FileText, Trash2 } from 'lucide-react'
import { arrayMove } from '@dnd-kit/sortable'
import toast from 'react-hot-toast'
import PageHeader from '../components/PageHeader'
import { Field } from '../components/Field'
import { AppPages } from '../components/AppFields'
import AppPreview from '../components/builder/AppPreview'
import SectionEditor from '../components/builder/SectionEditor'
import SectionList, { sectionName } from '../components/builder/SectionList'
import { SECTION_ICONS } from '../components/builder/icons'
import {
  useAppSettings, useCollections, useLayoutHistory, usePublishLayout, useSaveDraft, useDeleteDraft, loadVersion,
} from '../lib/queries'
import { SECTION_TYPES, uid } from '../shared/homeLayout'
import { BUILT_IN_PAGES, layoutProblems, makePage, partOf, withPageDefaults, withParts } from '../shared/pages'

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const layoutOf = (saved) => structuredClone({ home: { sections: saved.home.sections }, pages: withPageDefaults(saved.pages) })
const when = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
const smallButton = 'flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-[12px] text-neutral-600 hover:text-ink disabled:opacity-40'

export default function Builder() {
  const { data, isLoading } = useAppSettings()
  const { data: history, isLoading: historyLoading, isError: historyError } = useLayoutHistory()
  const { data: colData } = useCollections()
  const publish = usePublishLayout()
  const saveDraft = useSaveDraft()
  const deleteDraft = useDeleteDraft()
  const [layout, setLayout] = useState(null)
  const [saved, setSaved] = useState(null) // what was last loaded or saved, to know what is unsaved
  const [page, setPage] = useState('home')
  const [selected, setSelected] = useState(null)
  const [adding, setAdding] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const editorRef = useRef(null)
  const collections = colData?.collections ?? []

  const published = useMemo(() => (data?.config ? layoutOf(data.config) : null), [data])

  const load = (next) => {
    setLayout(structuredClone(next))
    setSaved(structuredClone(next))
  }

  // Open the draft when there is one, else what customers see now.
  useEffect(() => {
    if (layout || !published || historyLoading) return
    const start = history?.draft ? layoutOf(history.draft.layout) : published
    load(start)
    const fromLink = window.location.hash.slice(1) // e.g. /#offers opens that section
    const list = start.home.sections
    setSelected((list.find((s) => s.id === fromLink || s.type === fromLink) ?? list.find((s) => s.type === 'slider') ?? list[0])?.id)
  }, [layout, published, history, historyLoading])

  const unsaved = useMemo(() => !!layout && !same(layout, saved), [layout, saved])
  const differs = useMemo(() => !!layout && !same(layout, published), [layout, published])
  const problems = useMemo(() => (layout ? layoutProblems(layout) : []), [layout])

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!unsaved) return
    const h = (e) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [unsaved])

  if (isLoading || historyLoading || !layout) return <p className="py-10 text-center text-[13px] text-neutral-400">Loading the app layout…</p>

  const custom = layout.pages.custom.find((p) => p.id === page)
  // A page can disappear when an older layout is loaded.
  const current = custom || BUILT_IN_PAGES[page] ? page : 'home'
  const sections = current === 'home' ? layout.home.sections : custom ? custom.sections : layout.pages[current].sections

  const setCustom = (id, patch) => setLayout((l) => ({ ...l, pages: { ...l.pages, custom: l.pages.custom.map((p) => (p.id === id ? { ...p, ...patch(p) } : p)) } }))
  const setSections = (fn) => {
    if (custom) return setCustom(custom.id, (p) => ({ sections: fn(p.sections) }))
    setLayout((l) =>
      current === 'home'
        ? { ...l, home: { sections: fn(l.home.sections) } }
        : { ...l, pages: { ...l.pages, [current]: { sections: withParts(current, fn(l.pages[current].sections)) } } },
    )
  }
  const update = (id, patch) => setSections((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  const section = sections.find((s) => s.id === selected)

  // On phones and tablets the editor sits under the list: bring it into view.
  const choose = (id) => {
    setSelected(id)
    if (window.innerWidth < 1024) setTimeout(() => editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }
  const openPage = (id, list) => {
    setPage(id)
    setAdding(false)
    setSelected(list.find((s) => !partOf(id, s)?.locked)?.id ?? null)
  }

  // A new section goes right after the one being edited, else at the end.
  const insertAfter = (s) => {
    const at = sections.findIndex((x) => x.id === selected)
    setSections((l) => (at < 0 ? [...l, s] : l.toSpliced(at + 1, 0, s)))
    choose(s.id)
    setAdding(false)
  }
  const duplicate = (s) => {
    const fresh = (list, p) => list?.map((x) => ({ ...x, id: uid(p) }))
    const copy = { ...structuredClone(s), id: uid(s.type) }
    if (s.slides) copy.slides = fresh(copy.slides, 'slide')
    if (s.items) copy.items = fresh(copy.items, 'item')
    insertAfter(copy)
  }
  const remove = (s) => {
    if (!confirm(`Remove “${sectionName(current, s)}” from this page?`)) return
    setSections((l) => l.filter((x) => x.id !== s.id))
    setSelected(sections.find((x) => x.id !== s.id)?.id ?? null)
  }

  const addPage = () => {
    const p = makePage('New page')
    setLayout((l) => ({ ...l, pages: { ...l.pages, custom: [...l.pages.custom, p] } }))
    openPage(p.id, p.sections)
  }
  const removePage = () => {
    const inMenu = [...data.config.menu, ...data.config.quickActions].filter((m) => m.link?.type === 'page' && m.link.value === custom.id).map((m) => m.label)
    const warning = inMenu.length ? ` It is still opened by ${inMenu.join(', ')} in App settings, so change that too.` : ''
    if (!confirm(`Delete the page “${custom.title}”?${warning}`)) return
    setLayout((l) => ({ ...l, pages: { ...l.pages, custom: l.pages.custom.filter((p) => p.id !== custom.id) } }))
    openPage('home', layout.home.sections)
  }

  const openVersion = async (v) => {
    if (unsaved && !confirm('Your unsaved changes will be replaced by this version. Continue?')) return
    try {
      const { layout: old } = await loadVersion(v.id)
      setLayout(layoutOf(old))
      setShowHistory(false)
      openPage('home', old.home.sections)
      toast.success('Loaded. Check the preview, then publish to bring it back.')
    } catch (e) {
      toast.error(e.message)
    }
  }
  const dropDraft = () => {
    if (!confirm('Delete the draft and go back to what customers see now?')) return
    deleteDraft.mutate(undefined, { onSuccess: () => load(published) })
  }
  const keepAsSaved = (sent) => ({ onSuccess: () => setSaved(sent) })

  const busy = publish.isPending || saveDraft.isPending || deleteDraft.isPending
  const preview = (onSelect) => (
    <AppPreview page={current} customPage={custom} sections={sections} config={data.config} collections={collections} selectedId={selected} onSelect={onSelect} onMove={(from, to) => setSections((l) => arrayMove(l, from, to))} />
  )
  const tabs = [
    ['home', 'Home', layout.home.sections],
    ...Object.entries(BUILT_IN_PAGES).map(([k, p]) => [k, p.label, layout.pages[k].sections]),
    ...layout.pages.custom.map((p) => [p.id, p.title || 'Untitled page', p.sections]),
  ]

  return (
    <AppPages.Provider value={layout.pages.custom}>
      <div className="flex flex-col gap-4 pb-16">
        <PageHeader title="App builder" demo={data?.demo} subtitle="Build the pages of the Black Petals app. Customers see changes after you publish, the next time they open the app.">
          {unsaved && <button onClick={() => setLayout(structuredClone(saved))} className={smallButton}><Undo2 size={13} /> Discard changes</button>}
          <button onClick={() => setShowHistory(true)} className={smallButton}><History size={13} /> Earlier versions</button>
          <button onClick={() => setShowPreview(true)} className={`${smallButton} 2xl:hidden`}><Smartphone size={13} /> Preview</button>
          <button disabled={!unsaved || busy} onClick={() => saveDraft.mutate(layout, keepAsSaved(layout))} className={smallButton}>
            <FileText size={13} /> {saveDraft.isPending ? 'Saving…' : 'Save draft'}
          </button>
          <button
            disabled={!differs || busy || problems.length > 0}
            onClick={() => publish.mutate(layout, keepAsSaved(layout))}
            title={problems[0]}
            className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-white disabled:opacity-40"
          >
            <Save size={14} /> {publish.isPending ? 'Publishing…' : differs ? 'Publish to app' : 'Published'}
          </button>
        </PageHeader>

        {historyError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[12px] text-rose-800">
            Your draft and earlier versions could not be loaded, so you’re looking at what customers see now. Reload the page before you save a draft, or it will replace the old one.
          </div>
        )}
        {history?.draft && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-black/5 bg-white px-4 py-2.5 text-[12px] text-neutral-600">
            <span>You have a draft from {when(history.draft.at)}. Customers don’t see it until you publish.</span>
            <button onClick={dropDraft} disabled={busy} className="font-medium text-rose-600 underline underline-offset-2">Delete draft</button>
          </div>
        )}
        {differs && problems.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[12px] text-amber-900">
            <b className="font-medium">Fix before publishing:</b> {problems.join(' · ')}
          </div>
        )}

        {/* page picker */}
        <nav aria-label="App pages" className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-black/5 bg-white p-1.5">
          {tabs.map(([id, label, list]) => (
            <button key={id} aria-current={current === id ? 'page' : undefined} onClick={() => openPage(id, list)} className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-[13px] ${current === id ? 'bg-ink font-medium text-white' : 'text-neutral-600 hover:bg-panel'}`}>
              {label}
            </button>
          ))}
          <button onClick={addPage} className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] text-neutral-600 hover:bg-panel"><Plus size={13} /> New page</button>
        </nav>
        {BUILT_IN_PAGES[current] && <p className="-mt-2 px-1 text-[12px] text-neutral-500">{BUILT_IN_PAGES[current].hint}</p>}
        {custom && (
          <div className="card flex flex-wrap items-end gap-3 p-4">
            <div className="w-full sm:w-72"><Field label="Page name (shown at the top of the page)"><input className="input" maxLength={40} value={custom.title} onChange={(e) => setCustom(custom.id, () => ({ title: e.target.value }))} /></Field></div>
            <p className="min-w-0 flex-1 basis-60 text-[12px] text-neutral-500">Customers reach this page from a link: on any banner, button or menu item, choose <b className="font-medium">My page</b> and pick this one.</p>
            <button onClick={removePage} className="flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-2 text-[12px] text-rose-600 hover:bg-rose-50"><Trash2 size={13} /> Delete page</button>
          </div>
        )}

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[290px_minmax(0,1fr)] 2xl:grid-cols-[290px_minmax(0,1fr)_320px]">
          {/* section list */}
          <section className="card p-2 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
            <div className="eyebrow px-2 pb-1.5 pt-2">Top to bottom · drag to move</div>
            {sections.length === 0 && <p className="px-2 py-4 text-[12px] text-neutral-400">This page is empty. Add a section.</p>}
            <SectionList
              page={current}
              sections={sections}
              selected={selected}
              onSelect={choose}
              onMove={(from, to) => setSections((l) => arrayMove(l, from, to))}
              onToggle={(s) => update(s.id, { enabled: !s.enabled })}
            />
            {adding ? (
              <AddSection taken={sections} onAdd={(type) => insertAfter(SECTION_TYPES[type].make())} onClose={() => setAdding(false)} />
            ) : (
              <button onClick={() => setAdding(true)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/15 py-2 text-[12px] text-neutral-600 hover:border-black/30 hover:text-ink">
                <Plus size={13} /> Add section
              </button>
            )}
          </section>

          {/* editor */}
          <section ref={editorRef} className="card min-w-0 scroll-mt-20 p-4 sm:p-5">
            {!section ? (
              <p className="py-16 text-center text-[13px] text-neutral-400">Choose a section on the left, or add one.</p>
            ) : (
              <SectionEditor
                key={section.id}
                s={section}
                page={current}
                update={(patch) => update(section.id, patch)}
                onRemove={() => remove(section)}
                onDuplicate={() => duplicate(section)}
                collections={collections}
                product={data.config.product}
              />
            )}
          </section>

          {/* live preview on wide screens */}
          <section className="hidden 2xl:sticky 2xl:top-4 2xl:block">
            <div className="eyebrow mb-2 flex items-center gap-1.5"><Smartphone size={12} /> Preview · click or drag a section</div>
            {preview(setSelected)}
          </section>
        </div>

        {showPreview && (
          <Overlay onClose={() => setShowPreview(false)} className="2xl:hidden">
            {preview((id) => { setShowPreview(false); choose(id) })}
            <button onClick={() => setShowPreview(false)} className="rounded-full bg-white px-4 py-2 text-[12px] font-medium">Close preview</button>
          </Overlay>
        )}
        {showHistory && (
          <Overlay onClose={() => setShowHistory(false)}>
            <Versions versions={history?.versions ?? []} demo={history?.demo} onOpen={openVersion} onClose={() => setShowHistory(false)} />
          </Overlay>
        )}
      </div>
    </AppPages.Provider>
  )
}

function Overlay({ onClose, className = '', children }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 ${className}`} onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className="flex max-h-full flex-col items-center gap-3">{children}</div>
    </div>
  )
}

function Versions({ versions, demo, onOpen, onClose }) {
  return (
    <div className="card flex max-h-[80vh] w-[min(420px,90vw)] flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-medium">Earlier versions</h2>
          <p className="text-[12px] text-neutral-500">Every time you publish, the layout of all pages is kept here (the last 20). Opening one doesn’t change the app until you publish it.</p>
        </div>
        <button onClick={onClose} aria-label="Close" className="text-neutral-400 hover:text-ink"><X size={16} /></button>
      </div>
      {versions.length === 0 ? (
        <p className="rounded-xl bg-panel px-4 py-6 text-center text-[12px] text-neutral-500">{demo ? 'Versions are kept once Shopify is connected.' : 'Nothing published yet.'}</p>
      ) : (
        <ul className="flex flex-col gap-1 overflow-y-auto">
          {versions.map((v, i) => (
            <li key={v.id} className="flex items-center justify-between gap-3 rounded-xl bg-panel px-3 py-2">
              <span>
                <span className="block text-[13px] font-medium">{when(Number(v.id.slice(2)))}</span>
                <span className="block text-[11px] text-neutral-500">{i === 0 ? 'Last published · ' : ''}{v.by}</span>
              </span>
              <button onClick={() => onOpen(v)} className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-[12px]">Open</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function AddSection({ taken, onAdd, onClose }) {
  return (
    <div className="mt-2 rounded-xl border border-black/5 bg-panel p-1.5">
      <div className="flex items-center justify-between px-1.5 pb-1 pt-0.5">
        <span className="eyebrow">Add a section</span>
        <button onClick={onClose} className="text-neutral-400 hover:text-ink" aria-label="Close"><X size={13} /></button>
      </div>
      {Object.entries(SECTION_TYPES).map(([type, t]) => {
        const Icon = SECTION_ICONS[type]
        const used = t.single && taken.some((s) => s.type === type)
        return (
          <button key={type} disabled={used} onClick={() => onAdd(type)} className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white disabled:opacity-40 disabled:hover:bg-transparent">
            <Icon size={14} className="mt-0.5 shrink-0 text-neutral-500" />
            <span>
              <span className="block text-[12px] font-medium">{t.label}</span>
              <span className="block text-[11px] text-neutral-500">{used ? 'Already on this page' : t.hint}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
