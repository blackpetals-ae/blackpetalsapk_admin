// On/off switch used across the settings screens.
export default function Toggle({ checked, onChange, label, title }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-neutral-600" title={title}>
      {label}
      <button type="button" role="switch" aria-checked={checked} aria-label={label || title} onClick={() => onChange(!checked)} className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-ink' : 'bg-neutral-300'}`}>
        <span className={`absolute top-0.5 size-4 rounded-full transition ${checked ? 'left-[18px] bg-lime' : 'left-0.5 bg-white'}`} />
      </button>
    </label>
  )
}
