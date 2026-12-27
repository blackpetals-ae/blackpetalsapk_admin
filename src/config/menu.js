// The one menu of App Studio. Every settings section is listed here once: its name in the menu, where
// customers see it in the app, and `part`, the piece of the settings it edits (used to mark changes).
import {
  ArrowDownWideNarrow, Building2, Contact, Grid3x3, LayoutGrid, ListTree, Menu, PackagePlus, PanelTop, RefreshCw, RectangleHorizontal, ShoppingBag, Tags, Type, Zap,
} from 'lucide-react'
import { BUILT_IN_PAGES } from '../shared/pages'
import { isTabShown } from './hiddenFeatures'

export const SETTINGS_GROUPS = [
  {
    title: 'Menus & lists',
    items: [
      { key: 'home-top', label: 'Top of the home page', icon: PanelTop, where: 'The shop name, the call button and the search bar at the top of the home page.', part: (c) => [c.homeTop, c.support.phone] },
      { key: 'menu', label: 'Side menu', icon: Menu, where: 'The list that opens when a customer taps ☰ at the top left of the home page, and its colour.', part: (c) => [c.menu, c.sideMenu] },
      { key: 'shortcuts', label: 'Quick action cards', icon: Zap, where: 'The coloured cards under “Quick Actions” on the home page.', part: (c) => c.quickActions },
      { key: 'category-tabs', label: 'Category tabs', icon: LayoutGrid, where: 'The row of tabs next to “All” at the top of the all flowers screen (Catalog).', part: (c) => c.collections.categoryTabs },
      { key: 'all-tab', label: 'Order of the “All” tab', icon: ArrowDownWideNarrow, where: 'The products in the “All” tab, which opens first when a customer taps Catalog at the bottom of the app.', part: (c) => c.collections.allTab },
      { key: 'occasions', label: 'Occasions & seasons', icon: ListTree, where: 'The “Shop by Occasion” and “Seasonal Collections” screens.', part: (c) => [c.collections.occasionGroups, c.collections.seasonalGroups] },
      { key: 'columns', label: 'Collections per row', icon: Grid3x3, where: 'The “All Collections”, “Shop by Occasion” and “Seasonal Collections” screens. For categories on the home page, open Home page and click that section.', part: (c) => c.collections.columns },
      { key: 'names', label: 'Collection names', icon: Tags, where: 'Everywhere the app shows the name of a Shopify collection.', part: (c) => c.collections.nameOverrides },
      { key: 'buttons', label: 'Buttons', icon: RectangleHorizontal, where: 'The filter, cart, buy and other main buttons all over the app.', part: (c) => c.buttons },
    ],
  },
  {
    title: 'Shop details',
    items: [
      { key: 'ordering', label: 'Ordering rules', icon: ShoppingBag, where: 'The cart and the checkout.', part: (c) => [c.store, c.timeSlots, c.emirates, c.pickupEnabled] },
      { key: 'texts', label: 'App name & welcome texts', icon: Type, where: 'The opening screen, the sign-in screen, and the top of the home page and side menu.', part: (c) => c.brand },
      { key: 'product', label: 'Add-ons & price label', icon: PackagePlus, where: 'Every product page, and the add-ons in the cart.', part: (c) => c.product },
      { key: 'support', label: 'Contact & legal links', icon: Contact, where: 'My Account, and every button that is set to open “Contact us”.', part: (c) => c.support },
      { key: 'branches', label: 'Pickup branches', icon: Building2, where: 'The list of shops at checkout, when a customer chooses pickup.', part: (c) => c.branches },
      { key: 'updates', label: 'Update message', icon: RefreshCw, where: 'A full-screen message on phones that still have an old version of the app.', part: (c) => c.updates },
    ],
  },
].map((g) => ({ ...g, items: g.items.filter((i) => isTabShown(i.key)) }))

export const SETTINGS = SETTINGS_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })))

// Links from before the sections were split.
const OLD_KEYS = { collections: 'category-tabs' }
export const settingFor = (hash) => {
  const key = hash.replace(/^#/, '')
  return SETTINGS.find((s) => s.key === (OLD_KEYS[key] ?? key)) ?? SETTINGS[0]
}

export const PAGES_TITLE = 'App pages'
export const pagePath = (id) => (id === 'home' ? '/' : `/pages/${id}`)

// The pages of the app, in menu order, each with its own sections.
export const pagesOf = (layout) => [
  { id: 'home', label: 'Home page', where: 'The first screen customers see: banners, categories, offers and more.', sections: layout.home.sections },
  ...Object.entries(BUILT_IN_PAGES).map(([id, p]) => ({ id, label: `${p.label} page`, where: p.hint, sections: layout.pages[id].sections })),
  ...layout.pages.custom.map((p) => ({ id: p.id, label: p.title || 'Untitled page', where: 'A page you made. Customers open it from a banner, button or menu item that is set to “My page”.', sections: p.sections, custom: p })),
]
