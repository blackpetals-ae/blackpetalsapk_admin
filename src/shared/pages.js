// The app pages besides Home that the admin can edit, and the pages the admin makes.
// Must match the app's lib/pages.ts. Stored inside the app config as
//   pages: { category, product, cart: { sections }, custom: [{ id, title, sections }] }
//
// Each built-in page has parts the app draws itself (price, cart items…). They are saved in
// the same list as other sections, as { type: 'part', part }, so they can be moved around.
//   locked   always first, can't be moved     required   can't be hidden
import { homeProblems, uid } from './homeLayout.js'

export const BUILT_IN_PAGES = {
  category: {
    label: 'Category',
    hint: 'The page with all products of a collection. What you add here shows on every collection.',
    parts: [{ part: 'grid', label: 'Product grid', hint: 'The products of the collection.', required: true, defaults: { columns: 2 } }],
  },
  product: {
    label: 'Product',
    hint: 'The page of one product. What you add here shows on every product.',
    parts: [
      { part: 'gallery', label: 'Photos & video', hint: "The product's own pictures. Always at the top.", required: true, locked: true },
      { part: 'title', label: 'Name & price', hint: 'Product name, rating, price and delivery label.', required: true },
      { part: 'description', label: 'Description', hint: "The product's description from Shopify." },
      { part: 'addOns', label: 'Add-ons', hint: 'Balloons and other extras.' },
      { part: 'message', label: 'Card message', hint: 'Where the customer types a personal message.' },
    ],
  },
  cart: {
    label: 'Cart',
    hint: 'What the customer is about to buy. Checkout and payment keep their fixed layout.',
    parts: [
      { part: 'items', label: 'Cart items', hint: 'The products in the cart.', required: true },
      { part: 'addOns', label: 'Add-ons', hint: 'Extras the customer can add with one tap.' },
      { part: 'coupon', label: 'Discount code', hint: 'Where the customer enters a code.' },
      { part: 'totals', label: 'Totals', hint: 'Subtotal, discount, delivery and total.', required: true },
    ],
  },
}

export const partOf = (page, section) => BUILT_IN_PAGES[page]?.parts.find((p) => section.type === 'part' && p.part === section.part)

// Every built-in part exactly once, required ones showing and locked ones first.
export function withParts(page, saved) {
  const { parts } = BUILT_IN_PAGES[page]
  const seen = new Set()
  const list = (Array.isArray(saved) ? saved : []).filter((s) => {
    if (s.type !== 'part') return true
    if (seen.has(s.part) || !partOf(page, s)) return false
    return seen.add(s.part)
  })
  parts.forEach((p, i) => {
    if (seen.has(p.part)) return
    const before = parts[i - 1]?.part // a part this layout didn't have yet goes after its usual neighbour
    const at = list.findIndex((s) => s.type === 'part' && s.part === before) + 1
    list.splice(at, 0, { id: `part-${p.part}`, type: 'part', part: p.part, enabled: true, ...p.defaults })
  })
  const locked = (s) => !!partOf(page, s)?.locked
  return [...list.filter(locked), ...list.filter((s) => !locked(s))].map((s) => (partOf(page, s)?.required ? { ...s, enabled: true } : s))
}

export function withPageDefaults(saved) {
  const out = {}
  for (const page of Object.keys(BUILT_IN_PAGES)) out[page] = { sections: withParts(page, saved?.[page]?.sections) }
  out.custom = Array.isArray(saved?.custom) ? saved.custom : []
  return out
}

export function makePage(title) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30)
  return {
    id: uid(slug || 'page'),
    title,
    sections: [{ id: uid('text'), type: 'text', enabled: true, title, body: '', align: 'left', button: '', link: { type: 'none' } }],
  }
}

// Problems on any page that should stop a publish, phrased for the admin.
export function layoutProblems({ home, pages }) {
  const ids = pages.custom.map((p) => p.id)
  const all = [
    ['Home', home],
    ...Object.entries(BUILT_IN_PAGES).map(([k, p]) => [p.label, pages[k]]),
    ...pages.custom.map((p) => [p.title || 'Untitled page', p]),
  ]
  const out = all.flatMap(([label, page]) => homeProblems(page, ids).map((x) => `${label} › ${x}`))
  if (pages.custom.some((p) => !p.title.trim())) out.push('Give every page a name')
  return out
}
