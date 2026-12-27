// Grids of collections with 2 to 6 in a row. Must match the app's lib/columns.ts, which draws them.

export const COLUMN_CHOICES = [2, 3, 4, 5, 6]

// The app screens that only list collections, and where each one's number is saved (collections.columns).
export const COLLECTION_SCREENS = [
  { key: 'all', label: 'All Collections', where: 'Opens from “See all” next to the categories on the home page.' },
  { key: 'occasions', label: 'Shop by Occasion', where: 'Opens from the side menu and the quick action cards.' },
  { key: 'seasonal', label: 'Seasonal Collections', where: 'Opens from the side menu and the quick action cards.' },
]

const NAME_BELOW_FROM = 4 // from here a name no longer fits on the picture, so it goes under it
const NAME_SIZE = { 3: 13, 4: 12, 5: 11, 6: 10 }
const MIN_NAME_SIZE = 6.5
const LETTER = 0.67

export const columnsOf = (v, fallback) => (COLUMN_CHOICES.includes(v) ? v : fallback)

// The same measurements the app works out, for a grid `total` wide.
export function gridOf(total, columns, gap) {
  const nameBelow = columns >= NAME_BELOW_FROM
  const space = nameBelow ? (gap * 2) / 3 : gap
  return { columns, gap: space, width: (total - space * (columns - 1)) / columns - 1, nameBelow, nameReach: nameBelow ? space / 2 - 1 : 0 }
}

// Small enough for the longest word to stay whole. One that still can't fit gets a single line and ends in "…".
export function fitName(name, room, columns, lines) {
  const longest = Math.max(1, ...name.split(/\s+/).map((w) => w.length))
  const size = Math.max(MIN_NAME_SIZE, Math.min(NAME_SIZE[columns], room / (longest * LETTER)))
  return { size, lines: size * longest * LETTER > room + 0.01 ? 1 : lines }
}

export const cornerOf = (radius, width) => Math.min(radius, width / 4)
