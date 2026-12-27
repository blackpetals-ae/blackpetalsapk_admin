// Everything in the app that doesn't come from Shopify, controlled from the portal.
// Defaults are exactly what the app did before, so nothing changes until an admin edits it.
// Must match the app's lib/appConfig.ts (which validates every field before using it).

import { ALL_TAB } from './allTab.js'
import { buttonProblems, withButtonDefaults } from './buttons.js'
import { HOME_TOP, homeTopProblems } from './homeTop.js'

// Icons the app can show (Material Icons names). `label` is what the admin sees.
export const APP_ICONS = [
  ['home', 'Home'], ['celebration', 'Celebration'], ['ac-unit', 'Snowflake'], ['category', 'Categories'],
  ['shopping-cart', 'Cart'], ['local-offer', 'Tag'], ['receipt-long', 'Receipt'], ['local-shipping', 'Truck'],
  ['receipt', 'Bill'], ['favorite-border', 'Heart'], ['settings', 'Settings'], ['help-outline', 'Help'],
  ['auto-awesome', 'Sparkle'], ['percent', 'Percent'], ['event', 'Calendar'], ['local-florist', 'Flower'],
  ['card-giftcard', 'Gift'], ['cake', 'Cake'], ['star', 'Star'], ['support-agent', 'Support'],
  ['phone', 'Phone'], ['chat', 'Chat'], ['storefront', 'Shop'], ['bolt', 'Lightning'], ['eco', 'Leaf'],
  ['workspace-premium', 'Premium'], ['new-releases', 'New'], ['person', 'Person'],
]

export const GRADIENTS = [
  ['#d60407', '#ef4a4c'], ['#7e22ce', '#c084fc'], ['#ea580c', '#fb923c'], ['#16a34a', '#4ade80'],
  ['#0284c7', '#38bdf8'], ['#be185d', '#f472b6'], ['#111113', '#525252'], ['#a16207', '#facc15'],
]

export const DEFAULT_CONTROLS = {
  // Ordering rules used by the cart and checkout.
  store: {
    ordersOpen: true,
    closedMessage: "We're not taking new orders right now. Please check back soon.",
    daysAhead: 14,
    sameDayEnabled: true,
    sameDayCutoff: '', // HH:MM in UAE time; after this, today can't be chosen. Empty = no cutoff.
    blockedDates: [], // [{ date: 'YYYY-MM-DD', reason: 'Eid holiday' }]
    checkoutNote: 'Final delivery fee and taxes are confirmed on the secure payment page.',
    cartDeliveryLabel: 'FREE',
    couponsEnabled: true,
  },

  // Words the app shows.
  brand: {
    appName: 'Black Petals Flowers',
    headerLocation: 'Dubai, UAE',
    drawerTagline: 'Fresh Flowers Delivered',
    splashTagline: 'Happiness Delivered Fresh',
    splashLoading: 'Arranging your blooms...',
    signinTagline: 'Where every bouquet tells a story',
  },

  // The side menu (☰ on the home screen), top to bottom.
  menu: [
    { id: 'home', icon: 'home', label: 'Home', enabled: true, badge: '', link: { type: 'none' } },
    { id: 'occasion', icon: 'celebration', label: 'Shop by Occasion', enabled: true, badge: 'NEW', link: { type: 'screen', value: '/collections?type=occasions' } },
    { id: 'seasonal', icon: 'ac-unit', label: 'Seasonal Collections', enabled: true, badge: '', link: { type: 'screen', value: '/collections?type=seasonal' } },
    { id: 'categories', icon: 'category', label: 'Categories', enabled: true, badge: '', link: { type: 'screen', value: '/category' } },
    { id: 'cart', icon: 'shopping-cart', label: 'My Cart', enabled: true, badge: '', link: { type: 'screen', value: '/cart' } },
    { id: 'deals', icon: 'local-offer', label: 'Flash Deals', enabled: true, badge: '', link: { type: 'none' } },
    { id: 'orders', icon: 'receipt-long', label: 'My Orders', enabled: true, badge: '', link: { type: 'screen', value: '/myorders' } },
    { id: 'trackorder', icon: 'local-shipping', label: 'Track my Order', enabled: true, badge: '', link: { type: 'screen', value: '/trackorder' } },
    { id: 'receipt', icon: 'receipt', label: 'Order Receipt', enabled: true, badge: '', link: { type: 'screen', value: '/orderreceipt' } },
    { id: 'wishlist', icon: 'favorite-border', label: 'Wishlist', enabled: true, badge: '', link: { type: 'none' } },
    { id: 'settings', icon: 'settings', label: 'Settings', enabled: true, badge: '', link: { type: 'none' } },
    { id: 'help', icon: 'help-outline', label: 'Help & Support', enabled: true, badge: '', link: { type: 'support' } },
  ],

  // The shortcut cards on the home screen.
  quickActions: [
    { id: 'custom', icon: 'auto-awesome', label: 'Custom Bouquet', subtitle: 'Coming soon...', colors: ['#d60407', '#ef4a4c'], enabled: true, link: { type: 'none' } },
    { id: 'sameday', icon: 'local-shipping', label: 'Same Day Delivery', subtitle: '', colors: ['#7e22ce', '#c084fc'], enabled: true, link: { type: 'none' } },
    { id: 'deals', icon: 'percent', label: 'Flash Deals', subtitle: '', colors: ['#ea580c', '#fb923c'], enabled: true, link: { type: 'none' } },
    { id: 'occasion', icon: 'event', label: 'By Occasion', subtitle: '', colors: ['#16a34a', '#4ade80'], enabled: true, link: { type: 'screen', value: '/collections?type=occasions' } },
    { id: 'seasonal', icon: 'ac-unit', label: 'Seasonal', subtitle: '', colors: ['#0284c7', '#38bdf8'], enabled: true, link: { type: 'screen', value: '/collections?type=seasonal' } },
  ],

  // How Shopify collections are grouped and named in the app.
  collections: {
    occasionGroups: [
      { title: 'Romantic', handles: ['love', 'anniversary', 'valentines-special'] },
      { title: 'Celebrations', handles: ['wedding', 'bridal-bouquet', 'birthday', 'celebration', 'congratulations'] },
      {
        title: 'Thoughtful Gestures',
        handles: ['thank-you', 'friendship', 'get-well-soon', 'corporate-flowers', 'i-am-sorry', 'sympathy-flowers', 'miss-you-collection', 'preserved-roses', 'housewarming-flowers', 'just-because'],
      },
      { title: 'Special People', handles: ['for-him', 'for-her', 'for-baby'] },
    ],
    seasonalGroups: [
      { title: 'Islamic Occasions', handles: ['ramadan-bouquet', 'eid-al-fitr-collection', 'eid-al-adha-collection', 'hajj-collection', 'islamic-new-year'] },
      { title: 'Special Days', handles: ['emirati-womens-day', 'mothers-day', 'fathers-day', 'womens-day', 'teachers-day-collection', 'graduation-collection'] },
      { title: 'Festive Collections', handles: ['valentines-special', 'new-year-collection', 'uae-national-day', 'halloween', 'diwali', 'christmas'] },
    ],
    categoryTabs: ['100-roses', '500-roses', 'preserved-roses', 'lily-bouquets', 'sunflower-bouquets', 'tulip-bouquets', 'hydrangea-bouquets', 'luxury-bouquet', 'balloons', 'plants'],
    allTab: ALL_TAB,
    nameOverrides: {
      'ramadan-bouquet': 'Ramadan Collection',
      'eid-al-fitr-collection': 'Eid Al Fitr',
      'eid-al-adha-collection': 'Eid Al Adha',
      'new-year-collection': 'New Year Collection',
      'teachers-day-collection': "Teacher's Day",
      'graduation-collection': 'Graduation',
      'miss-you-collection': 'Miss You',
    },
    columns: { all: 2, occasions: 2, seasonal: 2 }, // collections in a row on each collection screen, 2 to 6
  },

  // Product page and cart extras.
  product: {
    addOnsEnabled: true,
    addOnsCollections: ['balloons'], // in the order customers see them
    addOnsCollection: 'balloons', // always the first of them: app versions that only know one read this
    addOnsTitle: 'ADD-ONS',
    cartAddOnsTitle: 'Complete Your Bouquet',
    showRating: true,
    shippingLabel: 'FREE SHIPPING',
    messageEnabled: true,
    messageMaxLength: 250,
  },

  // How customers reach the shop, and legal links.
  support: {
    whatsapp: '', // international number, e.g. 971585568110
    phone: '',
    email: '',
    instagram: '', // username
    privacyUrl: 'https://blackpetals.ae/policies/privacy-policy',
    termsUrl: '',
  },

  // Ask customers on old versions to update.
  updates: {
    minVersion: '', // e.g. 1.2.0; older versions see a blocking "Please update" screen
    message: 'A new version of Black Petals is available. Please update to keep ordering.',
    iosUrl: '',
    androidUrl: '',
  },

  // Size, colour and shape of the app's main buttons.
  buttons: withButtonDefaults(),

  // Colour of the shop name and height of the search bar on the home page.
  homeTop: HOME_TOP,

  // Colour of the side menu; empty means the app's red. Its items are in `menu`.
  sideMenu: { color: '' },
}

export const uidc = (p = 'i') => `${p}-${Math.random().toString(36).slice(2, 8)}`

// Merge a saved config over the defaults, one group at a time.
export function withControlDefaults(saved = {}) {
  const out = {}
  for (const [k, d] of Object.entries(DEFAULT_CONTROLS)) {
    const v = saved[k]
    if (Array.isArray(d)) out[k] = Array.isArray(v) ? v : structuredClone(d)
    else out[k] = { ...structuredClone(d), ...(v && typeof v === 'object' ? v : {}) }
  }
  out.buttons = withButtonDefaults(out.buttons)
  // Settings saved before several collections could be chosen only have the one.
  const { addOnsCollections, addOnsCollection } = saved.product ?? {}
  if (!Array.isArray(addOnsCollections) && addOnsCollection) out.product.addOnsCollections = [addOnsCollection]
  out.product = { ...out.product, ...addOnsFrom(out.product.addOnsCollections) }
  return out
}

// The add-ons fields for a list of chosen collections.
export const addOnsFrom = (handles) => ({ addOnsCollections: handles, addOnsCollection: handles[0] ?? '' })

const VERSION = /^\d+\.\d+\.\d+$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

// Problems that should stop a save, phrased for the admin.
export function controlProblems(c) {
  const out = []
  const s = c.store
  if (!(s.daysAhead >= 1 && s.daysAhead <= 60)) out.push('Booking window must be 1 to 60 days')
  if (s.sameDayCutoff && !TIME.test(s.sameDayCutoff)) out.push('Same-day cutoff must be a time like 14:00')
  if (!s.ordersOpen && !s.closedMessage.trim()) out.push('Add a message for customers while orders are paused')
  if (!c.brand.appName.trim()) out.push('App name cannot be empty')
  if (c.menu.some((m) => m.enabled && !m.label.trim())) out.push('Every menu item needs a label')
  if (c.quickActions.some((q) => q.enabled && !q.label.trim())) out.push('Every quick action needs a label')
  if (c.product.addOnsEnabled && !c.product.addOnsCollections.length) out.push('Choose at least one add-ons collection, or switch add-ons off')
  if (!(c.product.messageMaxLength >= 20 && c.product.messageMaxLength <= 1000)) out.push('Card message length must be 20 to 1000 characters')
  if (c.updates.minVersion && !VERSION.test(c.updates.minVersion)) out.push('Minimum version must look like 1.2.0')
  for (const k of ['privacyUrl', 'termsUrl']) if (c.support[k] && !/^https:\/\//.test(c.support[k])) out.push('Links must start with https://')
  for (const g of [...c.collections.occasionGroups, ...c.collections.seasonalGroups]) if (!g.title.trim()) out.push('Every collection group needs a title')
  if (c.sideMenu.color && !/^#[0-9a-f]{6}$/i.test(c.sideMenu.color)) out.push('Check the colour in “Side menu”')
  out.push(...buttonProblems(c.buttons), ...homeTopProblems(c.homeTop))
  return [...new Set(out)]
}
