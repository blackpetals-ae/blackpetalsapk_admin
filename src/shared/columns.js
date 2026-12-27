// Grids of collections (2 to 6 in a row), products (1 to 6) and add-ons (2 to 6). Must match the app's lib/columns.ts, which draws them.

export const COLUMN_CHOICES = [2, 3, 4, 5, 6]

// Products: with more than 4 in a row the heart and + buttons don't fit on the picture.
export const PRODUCT_CHOICES = [1, ...COLUMN_CHOICES]
export const PRODUCT_BUTTONS_UNTIL = 4
export const PRODUCT_PRICE_SIZE = { 1: 14, 2: 13, 3: 12, 4: 11, 5: 9.5, 6: 8 }

const ADD_ON_SIZE = {
  2: { name: 13, price: 12.5 },
  3: { name: 12, price: 11.5 },
  4: { name: 10.5, price: 10 },
  5: { name: 9.5, price: 9 },
  6: { name: 8.5, price: 7.5 },
}

// The app screens that only list collections, and where each one's number is saved (collections.columns).
export const COLLECTION_SCREENS = [
  { key: 'all', label: 'All Collections', where: 'Opens from “See all” next to the categories on the home page.' },
  { key: 'occasions', label: 'Shop by Occasion', where: 'Opens from the side menu and the quick action cards.' },
  { key: 'seasonal', label: 'Seasonal Collections', where: 'Opens from the side menu and the quick action cards.' },
]

const NAME_BELOW_FROM = 4 // from here a name no longer fits on the picture, so it goes under it
const NAME_SIZE = { 1: 16, 2: 14, 3: 13, 4: 12, 5: 11, 6: 10 }
const MIN_NAME_SIZE = 6.5
const LETTER = 0.67

export const columnsOf = (v, fallback) => (COLUMN_CHOICES.includes(v) ? v : fallback)
export const productColumnsOf = (v) => (PRODUCT_CHOICES.includes(v) ? v : 2)
export const addOnColumnsOf = (v) => columnsOf(v, 4)

// The same measurements the app works out, for a grid `total` wide.
export function gridOf(total, columns, gap, nameBelowFrom = NAME_BELOW_FROM) {
  const nameBelow = columns >= nameBelowFrom
  const space = nameBelow ? (gap * 2) / 3 : gap
  return { columns, gap: space, width: (total - space * (columns - 1)) / columns - 1, nameBelow, nameReach: nameBelow ? space / 2 - 1 : 0 }
}

// Products: the name and price are always under the picture, which stays uncovered.
export const productGridOf = (total, columns, gap) => gridOf(total, columns, gap, 1)

// Size of the heart and + buttons on a product's picture, and their distance from its edges.
export const productButtonOf = (width) => ({ round: Math.min(40, width / 4), inset: Math.min(12, width / 16) })

// Small enough for the longest word to stay whole. One that still can't fit gets a single line and ends in "…".
export const fitName = (name, room, columns, lines) => fitText(name, room, NAME_SIZE[columns], lines)

function fitText(name, room, biggest, lines) {
  const longest = Math.max(1, ...name.split(/\s+/).map((w) => w.length))
  const size = Math.max(MIN_NAME_SIZE, Math.min(biggest, room / (longest * LETTER)))
  return { size, lines: size * longest * LETTER > room + 0.01 ? 1 : lines }
}

export const cornerOf = (radius, width) => Math.min(radius, width / 4)

// "AED 150.00" has to stay on one line.
const PRICE_LETTERS = 10
const PRICE_LETTER = 0.6

// A row of add-ons that shows `columns` of them before the customer has to swipe. `border` is the card's.
export function addOnsOf(row, columns, border) {
  const small = columns >= 5
  const gap = small ? 5 : 8
  const padding = small ? 2 : 4
  const width = (row - gap * (columns - 1)) / columns
  const room = width - (padding + border) * 2
  return {
    gap,
    padding,
    width,
    priceSize: Math.min(ADD_ON_SIZE[columns].price, room / (PRICE_LETTERS * PRICE_LETTER)),
    fitName: (name) => fitText(name, room, ADD_ON_SIZE[columns].name, 2),
  }
}
