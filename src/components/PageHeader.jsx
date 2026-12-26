// Page title with breadcrumb, Live/Demo badge and actions on the right.
export function DemoBadge({ demo }) {
  if (!demo) return <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/70 px-2 py-0.5 text-[11px] font-medium"><span className="size-1.5 animate-pulse rounded-full bg-ink" />Live</span>
  return (
    <span title="Shopify isn't connected yet — showing sample data" className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
      Demo data
    </span>
  )
}

export default function PageHeader({ title, subtitle, demo, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 pt-1">
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-neutral-400">
          <span>Black Petals</span>
          <span className="text-neutral-300">/</span>
          <span>App Studio</span>
          <span className="text-neutral-300">/</span>
          <span className="font-medium text-neutral-700">{title}</span>
        </nav>
        <h1 className="mt-1 flex items-center gap-2.5 text-[24px] font-medium tracking-tight sm:text-[28px]">
          {title} {demo !== undefined && <DemoBadge demo={demo} />}
        </h1>
        {subtitle && <p className="text-[12px] text-neutral-400">{subtitle}</p>}
      </div>
      {children && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{children}</div>}
    </header>
  )
}
