// The app's home screen, as an ordered list of sections the admin edits in "App home".
// Must match the app's lib/homeLayout.ts. Stored inside the app config as `home.sections`.
//
// Links decide what happens when a customer taps something:
//   { type: 'none' } | { type: 'collection', value: '<shopify handle>' } | { type: 'screen', value: '<app route>' }
//   | { type: 'url', value: 'https://…' } (opens the browser) | { type: 'support' } (WhatsApp, else phone, else email)

export const DEFAULT_BANNER_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAwIJ8ayTBFr4UjgfZSH7KRPddwSPfYsQHjVvFD5UlQaLxgN8-1lMy7KCadMojySEfJvgPWzibR_4tAfXASf3_QJplLBokHrKvc6cffBzA9Yza4EXAJpuSg5OboAS5ar13HYp5BxOft5G6Nyz8drPs9Vb79JGX1cr6y-mQGSrfD_FFNbiN9BNxkskP3bxOxVKdU0sRwKDVkl1yjLAesa7WfU2cCyFyRifbVtHhvE4FQsS0OUr0U6ArNgld9m30igVPwRjCkp8Dbj_Y'

// App screens a banner, offer or category can open.
export const APP_SCREENS = [
  { value: '/category', label: 'All flowers' },
  { value: '/collections?type=all', label: 'All collections' },
  { value: '/collections?type=occasions', label: 'Shop by occasion' },
  { value: '/collections?type=seasonal', label: 'Seasonal collections' },
  { value: '/cart', label: 'Cart' },
  { value: '/myorders', label: 'My orders' },
  { value: '/trackorder', label: 'Track my order' },
  { value: '/orderreceipt', label: 'Order receipt' },
  { value: '/profile', label: 'My account' },
  { value: '/updatelog', label: "What's new" },
]

export const LINK_TYPES = [
  ['none', 'Nothing'],
  ['collection', 'Collection'],
  ['screen', 'App screen'],
  ['url', 'Web link'],
  ['support', 'Contact us'],
]

export const OFFER_COLORS = ['#d60407', '#7e22ce', '#ea580c', '#16a34a', '#0284c7', '#111113']

export const uid = (p = 's') => `${p}-${Math.random().toString(36).slice(2, 8)}`

export const SECTION_TYPES = {
  announcement: {
    label: 'Announcement bar',
    hint: 'A thin coloured strip at the top, e.g. free delivery today.',
    make: () => ({ id: uid('announce'), type: 'announcement', enabled: true, text: 'Free same-day delivery across Dubai', color: '#d60407', link: { type: 'none' } }),
  },
  slider: {
    label: 'Banner slider',
    hint: 'Big swipeable banners. Each can have its own dates.',
    make: () => ({ id: uid('slider'), type: 'slider', enabled: true, autoplay: true, slides: [makeSlide()] }),
  },
  quickActions: {
    label: 'Quick actions',
    hint: 'The row of shortcut cards (Custom bouquet, Same day, By occasion…).',
    single: true,
    make: () => ({ id: uid('quick'), type: 'quickActions', enabled: true }),
  },
  categories: {
    label: 'Categories',
    hint: 'A grid of collections. Automatic from Shopify, or hand-picked.',
    make: () => ({ id: uid('cats'), type: 'categories', enabled: true, title: 'Shop by Category', source: 'auto', items: [] }),
  },
  offers: {
    label: 'Offers & promotions',
    hint: 'Promotion cards with a discount code and dates.',
    make: () => ({ id: uid('offers'), type: 'offers', enabled: true, title: 'Offers for you', items: [makeOffer()] }),
  },
  products: {
    label: 'Product row',
    hint: 'A swipeable row of products from one collection.',
    make: () => ({ id: uid('products'), type: 'products', enabled: true, title: 'Bestsellers', collection: '', limit: 10 }),
  },
}

export function makeSlide(over = {}) {
  return {
    id: uid('slide'),
    enabled: true,
    badge: 'Limited Offer',
    title: 'New banner',
    subtitle: '',
    image: '',
    button: 'Shop Now',
    link: { type: 'screen', value: '/category' },
    startsAt: '',
    endsAt: '',
    ...over,
  }
}

export function makeOffer(over = {}) {
  return {
    id: uid('offer'),
    enabled: true,
    title: '15% off all roses',
    subtitle: 'This week only',
    code: '',
    image: '',
    color: OFFER_COLORS[0],
    link: { type: 'none' },
    startsAt: '',
    endsAt: '',
    ...over,
  }
}

export function makeCategory(over = {}) {
  return { id: uid('cat'), name: 'New category', subtitle: '', image: '', link: { type: 'collection', value: '' }, ...over }
}

// What the app shows when nothing has been saved yet: the home screen as it is today.
export function defaultHome(banner) {
  const b = banner || {}
  return {
    sections: [
      { ...SECTION_TYPES.announcement.make(), id: 'announce', enabled: false },
      {
        id: 'hero',
        type: 'slider',
        enabled: b.enabled ?? true,
        autoplay: true,
        slides: [
          makeSlide({
            id: 'slide-main',
            title: b.title ?? "Valentine's Special",
            subtitle: b.subtitle ?? 'Get 25% Off Today',
            image: b.image || DEFAULT_BANNER_IMAGE,
            link: b.collection ? { type: 'collection', value: b.collection } : { type: 'screen', value: '/category' },
          }),
        ],
      },
      { id: 'quick', type: 'quickActions', enabled: true },
      { id: 'cats', type: 'categories', enabled: true, title: 'Shop by Category', source: 'auto', items: [] },
      { ...SECTION_TYPES.offers.make(), id: 'offers', enabled: false },
    ],
  }
}

// Is a dated item showing today? Dates are YYYY-MM-DD, both days included.
export function isLive(item, now = new Date()) {
  if (item.enabled === false) return false
  const day = now.toLocaleDateString('en-CA') // YYYY-MM-DD in local time
  if (item.startsAt && day < item.startsAt) return false
  if (item.endsAt && day > item.endsAt) return false
  return true
}

export function scheduleLabel(item, now = new Date()) {
  if (item.enabled === false) return 'Hidden'
  const day = now.toLocaleDateString('en-CA')
  if (item.startsAt && day < item.startsAt) return `Starts ${item.startsAt}`
  if (item.endsAt && day > item.endsAt) return 'Ended'
  if (item.endsAt) return `Until ${item.endsAt}`
  return 'Showing'
}

// Older app versions only know the single `banner`: keep it in step with the first live slide.
export function legacyBanner(home) {
  const slider = home.sections.find((s) => s.type === 'slider' && s.enabled)
  const slide = slider?.slides.find((s) => isLive(s))
  if (!slide) return { enabled: false, title: '', subtitle: '', image: DEFAULT_BANNER_IMAGE, collection: '' }
  return {
    enabled: true,
    title: slide.title,
    subtitle: slide.subtitle,
    image: slide.image || DEFAULT_BANNER_IMAGE,
    collection: slide.link?.type === 'collection' ? slide.link.value : '',
  }
}

// Problems that should stop a save, phrased for the admin.
export function homeProblems(home) {
  const out = []
  for (const s of home.sections) {
    const name = s.title || SECTION_TYPES[s.type]?.label
    if (s.type === 'slider') s.slides.forEach((x, i) => !x.image && x.enabled && out.push(`${name}: banner ${i + 1} needs an image`))
    if (s.type === 'products' && s.enabled && !s.collection) out.push(`${name}: choose a collection`)
    if (s.type === 'categories' && s.source === 'custom' && s.enabled && !s.items.length) out.push(`${name}: add at least one category`)
    if (s.type === 'announcement' && s.enabled && !s.text.trim()) out.push('Announcement bar: add some text')
    for (const x of [...(s.slides || []), ...(s.type === 'offers' ? s.items : [])]) {
      if (x.startsAt && x.endsAt && x.endsAt < x.startsAt) out.push(`${name}: "${x.title}" ends before it starts`)
    }
  }
  return out
}
