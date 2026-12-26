// The sections of a page, top to bottom. Drag the handle (or use the arrows) to change the order.
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowUp, ArrowDown, Eye, EyeOff, GripVertical, Lock } from 'lucide-react'
import { IconBtn } from '../AppFields'
import { SECTION_TYPES } from '../../shared/homeLayout'
import { partOf } from '../../shared/pages'
import { iconFor } from './icons'

export const sectionName = (page, s) => partOf(page, s)?.label || s.title || SECTION_TYPES[s.type]?.label || 'Other section'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

function summary(page, s) {
  switch (s.type) {
    case 'part': return partOf(page, s).locked ? 'Always at the top' : 'Built-in part'
    case 'announcement': return s.text || 'No text'
    case 'slider': return `${plural(s.slides.length, 'banner')}${s.autoplay ? ' · auto-slide' : ''}`
    case 'quickActions': return 'Shortcut cards'
    case 'categories': return s.source === 'auto' ? 'Automatic from Shopify' : `${s.items.length} hand-picked`
    case 'offers': return plural(s.items.length, 'offer')
    case 'products': return s.collection ? `From ${s.collection}` : 'No collection yet'
    case 'image': return s.image ? 'Picture' : 'No picture yet'
    case 'text': return s.body || 'Text'
    case 'video': return s.url || 'No video yet'
    case 'countdown': return s.endsAt ? `Until ${s.endsAt.replace('T', ' ')}` : 'No end time yet'
    case 'tiles': return plural(s.items.length, 'tile')
    case 'spacer': return s.line ? 'Line' : 'Empty space'
    default: return 'Made in a newer App Studio'
  }
}

export default function SectionList({ page, sections, selected, onSelect, onMove, onToggle }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const locked = sections.filter((s) => partOf(page, s)?.locked).length
  const onDragEnd = ({ active, over }) => {
    if (over && active.id !== over.id) onMove(sections.findIndex((s) => s.id === active.id), sections.findIndex((s) => s.id === over.id))
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-0.5">
          {sections.map((s, i) => (
            <Row
              key={s.id}
              s={s}
              name={sectionName(page, s)}
              info={summary(page, s)}
              part={partOf(page, s)}
              selected={selected === s.id}
              onSelect={() => onSelect(s.id)}
              onToggle={() => onToggle(s)}
              onUp={i > locked ? () => onMove(i, i - 1) : null}
              onDown={i < sections.length - 1 ? () => onMove(i, i + 1) : null}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

function Row({ s, name, info, part, selected, onSelect, onToggle, onUp, onDown }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: s.id, disabled: part?.locked })
  const Icon = iconFor(s)
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={isDragging ? 'relative z-10' : ''}>
      <div
        onClick={onSelect}
        className={`group flex cursor-pointer items-center gap-1.5 rounded-xl py-2 pl-1 pr-2 ${isDragging ? 'border border-black/10 bg-white shadow-lg' : selected ? 'border border-black/5 bg-panel shadow-sm' : 'border border-transparent hover:bg-panel/60'}`}
      >
        {part?.locked ? (
          <span className="grid h-7 w-5 shrink-0 place-items-center text-neutral-300"><Lock size={11} /></span>
        ) : (
          <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Drag ${name}`} title="Drag to move" className="grid h-7 w-5 shrink-0 cursor-grab touch-none place-items-center text-neutral-400 hover:text-ink active:cursor-grabbing">
            <GripVertical size={14} />
          </button>
        )}
        <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${!s.enabled ? 'bg-neutral-100 text-neutral-400' : part ? 'bg-neutral-200 text-ink' : 'bg-lime/60 text-ink'}`}><Icon size={14} /></span>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[13px] ${s.enabled ? 'font-medium' : 'text-neutral-400 line-through decoration-neutral-300'}`}>{name}</span>
          <span className="block truncate text-[11px] text-neutral-400">{info}</span>
        </span>
        {!part?.locked && (
          <span className="flex shrink-0 items-center opacity-70 group-hover:opacity-100">
            <IconBtn title="Move up" disabled={!onUp} onClick={onUp}><ArrowUp size={12} /></IconBtn>
            <IconBtn title="Move down" disabled={!onDown} onClick={onDown}><ArrowDown size={12} /></IconBtn>
            {!part?.required && <IconBtn title={s.enabled ? 'Hide in app' : 'Show in app'} onClick={onToggle}>{s.enabled ? <Eye size={12} /> : <EyeOff size={12} />}</IconBtn>}
          </span>
        )}
      </div>
    </li>
  )
}
