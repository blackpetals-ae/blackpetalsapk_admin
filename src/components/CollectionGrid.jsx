// A grid of collections as the app draws it, on a phone 375 points wide, shrunk to `width`.
import { cornerOf, fitName, gridOf } from '../shared/columns'

const PHONE = 375
const SIDE = 16

// items: [{ key, name, sub, image }]. `shape`: 'card' (name on the picture until it gets too small) or 'tile' (square, name always under it).
export default function CollectionGrid({ items, columns, width, shape = 'card', radius = 16, circle, textColor = '#1c0d15', big = { fontSize: 18, padding: 16 } }) {
  const scale = width / PHONE
  const px = (n) => n * scale
  const grid = gridOf(PHONE - SIDE * 2, columns, 12)
  const below = shape === 'tile' || grid.nameBelow
  const padding = columns === 2 ? big.padding : big.padding / 2
  const fit = (name) => {
    if (shape === 'tile' && columns <= 3) return { size: 12, lines: 2 }
    if (columns === 2) return { size: big.fontSize, lines: 3 }
    return fitName(name, below ? grid.width + grid.nameReach * 2 : grid.width - padding * 2, columns, below ? 2 : 3)
  }
  return (
    <div className="flex flex-wrap" style={{ gap: px(grid.gap), paddingInline: px(SIDE) }}>
      {items.map((c) => {
        const { size, lines } = fit(c.name)
        const fontSize = px(size)
        const clamp = lines === 1 ? 'truncate' : lines === 2 ? 'line-clamp-2' : 'line-clamp-3'
        return (
          <div key={c.key} style={{ width: px(grid.width) }}>
            <div
              className={`relative overflow-hidden bg-neutral-300 bg-cover bg-center ${shape === 'tile' ? 'aspect-square' : 'aspect-[4/5]'}`}
              style={{ backgroundImage: c.image ? `url("${c.image}")` : undefined, borderRadius: circle ? '50%' : px(cornerOf(radius, grid.width)) }}
            >
              {!below && (
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-transparent to-black/80 text-white" style={{ padding: px(padding) }}>
                  <div className={`${clamp} font-bold leading-tight`} style={{ fontSize }}>{c.name}</div>
                  {c.sub && <div className="truncate font-bold uppercase tracking-wider opacity-70" style={{ fontSize: fontSize * 0.55 + (columns === 2 ? 0 : px(1)) }}>{c.sub}</div>}
                </div>
              )}
            </div>
            {below && <div className={`mt-1 ${clamp} text-center font-semibold leading-tight`} style={{ fontSize, color: textColor, marginInline: -px(grid.nameReach) }}>{c.name}</div>}
          </div>
        )
      })}
    </div>
  )
}
