// Page title with its menu group, where customers see it, Live/Demo badge and actions on the right.
import { Smartphone } from 'lucide-react'

export function DemoBadge({ demo }) {
  if (!demo) return <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/70 px-2 py-0.5 text-[11px] font-medium"><span className="size-1.5 animate-pulse rounded-full bg-ink" />Live</span>
  return (
    <span title="Shopify isn't connected yet — showing sample data" className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
      Demo data
    </span>
  )
}

export default function PageHeader({ group, title, where, demo, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 pt-1">
      <div className="min-w-0">
        <p className="text-[13px] text-neutral-500">{group}</p>
        <h1 className="mt-1 flex flex-wrap items-center gap-2.5 text-[24px] font-medium tracking-tight sm:text-[28px]">
          {title} {demo !== undefined && <DemoBadge demo={demo} />}
        </h1>
        <p className="mt-1 flex items-start gap-1.5 text-[13px] text-neutral-600">
          <Smartphone size={14} className="mt-[3px] shrink-0" />
          <span><b className="font-medium text-ink">Where customers see it:</b> {where}</span>
        </p>
      </div>
      {children && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{children}</div>}
    </header>
  )
}
