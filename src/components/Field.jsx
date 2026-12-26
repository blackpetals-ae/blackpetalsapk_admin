// A labelled form field.
export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1 text-[12px] text-neutral-500">
      {label}
      {children}
    </label>
  )
}
