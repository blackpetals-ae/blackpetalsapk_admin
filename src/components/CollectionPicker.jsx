// Choose Shopify collections with checkboxes and drag the chosen ones into order.
import { useId, useState } from 'react'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronDown, GripVertical, Search, X } from 'lucide-react'
import { useCollections } from '../lib/queries'
import { useDragSensors } from '../lib/drag'

// Order matters here: `handles` is the order customers see. New ones go to the end.
export default function CollectionPicker({ label, handles, onChange, startOpen = false }) {
  const { data } = useCollections()
  const sensors = useDragSensors()
  const shown = [...new Set(handles)]
  const byHandle = new Map((data?.collections ?? []).map((c) => [c.handle, c]))
  const onDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) onChange(arrayMove(shown, shown.indexOf(active.id), shown.indexOf(over.id)))
  }
  return (
    <div className="flex flex-col gap-2.5">
      {shown.length === 0 ? (
        <p className="text-[12px] text-neutral-400">No collections yet. Tick some below.</p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={shown} strategy={rectSortingStrategy}>
            <ol aria-label={`${label}, in order`} className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-1.5">
              {shown.map((h, i) => (
                <Chosen
                  key={h}
                  handle={h}
                  position={i + 1}
                  title={byHandle.get(h)?.title || h}
                  // Only flag unknown collections when the list is the real one from Shopify.
                  missing={!!data && !data.demo && !byHandle.has(h)}
                  onRemove={() => onChange(shown.filter((x) => x !== h))}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}
      <CollectionChecklist
        label={label}
        checked={shown}
        startOpen={startOpen}
        onToggle={(c, on) => onChange(on ? [...shown, c.handle] : shown.filter((x) => x !== c.handle))}
      />
    </div>
  )
}

function Chosen({ handle, position, title, missing, onRemove }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: handle })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      title={missing ? 'Not found in Shopify, so the app skips it' : title}
      className={`flex items-center rounded-lg border bg-white text-[12px] ${missing ? 'border-amber-300 bg-amber-50' : 'border-black/10'} ${isDragging ? 'relative z-10 shadow-lg' : ''}`}
    >
      {/* The whole name is the handle. On touch screens a swipe still scrolls; a short press picks it up. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag ${title}, position ${position}${missing ? ', not found in Shopify' : ''}`}
        className="flex min-w-0 flex-1 cursor-grab touch-manipulation select-none items-center gap-1 py-1.5 pl-1 text-left active:cursor-grabbing"
      >
        <GripVertical size={13} className="shrink-0 text-neutral-400" />
        <span className="num shrink-0 text-[11px] text-neutral-400">{position}</span>
        <span className="truncate">{title}</span>
      </button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${title}`} className="grid size-7 shrink-0 place-items-center rounded-md text-neutral-400 hover:text-ink"><X size={12} /></button>
    </li>
  )
}

// Every collection in Shopify with a checkbox. `checked` is a list of handles.
export function CollectionChecklist({ label, checked, onToggle, startOpen = false }) {
  const { data, isError } = useCollections()
  const [open, setOpen] = useState(startOpen)
  const [search, setSearch] = useState('')
  const id = useId()
  const all = data?.collections ?? []
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const found = all.filter((c) => words.every((w) => `${c.title} ${c.handle}`.toLowerCase().includes(w)))
  const ticked = all.filter((c) => checked.includes(c.handle)).length

  return (
    <div className="rounded-xl border border-black/10 bg-white">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[13px]">
        <span>Choose collections <span className="sr-only">for {label}</span></span>
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          {data && `${ticked} of ${all.length} ticked`} <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <div id={id} className="border-t border-black/5 p-2">
          <label className="relative block">
            <span className="sr-only">Search collections for {label}</span>
            <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input type="search" className="input w-full pl-8!" placeholder="Search collections" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <ul className="mt-2 grid max-h-72 grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-x-2 overflow-y-auto">
            {found.map((c) => (
              <li key={c.handle}>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] hover:bg-panel">
                  <input type="checkbox" className="size-4 shrink-0 accent-ink" checked={checked.includes(c.handle)} onChange={(e) => onToggle(c, e.target.checked)} />
                  <span className="min-w-0 flex-1 truncate" title={c.title}>{c.title}</span>
                  {c.count != null && <span className="num shrink-0 text-[11px] text-neutral-400" title={`${c.count} products`}>{c.count}</span>}
                </label>
              </li>
            ))}
          </ul>
          {found.length === 0 && (
            <p className="px-2 py-3 text-[12px] text-neutral-500">
              {isError ? 'Your Shopify collections could not be loaded. Refresh the page to try again.' : !data ? 'Loading collections…' : 'No collection matches that search.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
