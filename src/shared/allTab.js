// The order of the “All” tab in the app. Must match the app's lib/allTab.ts.

export const ALL_TAB = {
  first: [], // collection handles: their products come first, in this order
  sort: 'best', // the order of all the other products
  balloonsLast: true,
}

export const BALLOONS = 'balloons'

export const ALL_TAB_SORTS = [
  ['best', 'Best selling first'],
  ['newest', 'Newest first'],
  ['low', 'Lowest price first'],
  ['high', 'Highest price first'],
  ['name', 'Name, A to Z'],
]
