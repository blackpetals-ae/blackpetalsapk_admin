// Stays at the bottom of the screen while there is something to publish.
import { Save, Undo2 } from 'lucide-react'

export default function UnsavedBar({ title, note, warning, onDiscard, onPublish, publishing, busy = publishing, blocked, children }) {
  return (
    <div role="region" aria-label="Unsaved changes" className="sticky bottom-20 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-ink px-4 py-3 text-white shadow-xl md:bottom-4">
      <div className="min-w-0 flex-1 basis-56">
        <div className="flex items-center gap-2 text-[13px] font-medium"><span className="size-2 shrink-0 rounded-full bg-lime" /> {title}</div>
        <p className={`text-[11px] ${warning ? 'text-amber-300' : 'hidden text-neutral-400 sm:block'}`}>{warning || note}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {onDiscard && (
          <button onClick={onDiscard} disabled={busy} className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-2 text-[12px] hover:bg-white/10 disabled:opacity-40">
            <Undo2 size={13} /> Discard
          </button>
        )}
        {children}
        <button onClick={onPublish} disabled={busy || !!blocked} title={blocked} className="flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-[12px] font-medium text-ink disabled:opacity-40">
          <Save size={14} /> {publishing ? 'Publishing…' : 'Publish to app'}
        </button>
      </div>
    </div>
  )
}
