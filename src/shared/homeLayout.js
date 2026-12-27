// The sections an app page is built from, and the home screen (an ordered list of them).
// Must match the app's lib/homeLayout.ts. Home is stored in the app config as `home.sections`;
// the other pages are in pages.js.
//
// Links decide what happens when a customer taps something:
//   { type: 'none' } | { type: 'collection', value: '<shopify handle>' } | { type: 'screen', value: '<app route>' }
//   | { type: 'page', value: '<id of a page made in the App builder>' }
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
  ['page', 'My page'],
  ['url', 'Web link'],
  ['support', 'Contact us'],
]

export const OFFER_COLORS = ['#d60407', '#7e22ce', '#ea580c', '#16a34a', '#0284c7', '#111113']

export const uid = (p = 's') => `${p}-${Math.random().toString(36).slice(2, 8)}`

// How a section can be styled. The defaults are the app's normal look.
export const DEFAULT_STYLE = { background: '', textColor: '', titleSize: 'm', shape: 'rounded' }

// The style options each type offers. Types that aren't listed have none.
export const STYLE_FIELDS = {
  announcement: ['textColor', 'shape'],
  slider: ['background', 'titleSize', 'shape'],
  quickActions: ['background', 'textColor', 'titleSize', 'shape'],
  categories: ['background', 'textColor', 'titleSize', 'shape'],
  offers: ['background', 'textColor', 'titleSize', 'shape'],
  products: ['background', 'textColor', 'titleSize', 'shape'],
  image: ['background', 'shape'],
  text: ['background', 'textColor', 'titleSize'],
  video: ['background', 'textColor', 'titleSize', 'shape'],
  countdown: ['textColor', 'titleSize', 'shape'],
  tiles: ['background', 'textColor', 'titleSize', 'shape'],
  reviews: ['background', 'textColor', 'titleSize', 'shape'],
}

export const IMAGE_SIZES = [
  ['strip', 'Thin strip', 3],
  ['wide', 'Wide', 16 / 9],
  ['square', 'Square', 1],
  ['tall', 'Tall', 4 / 5],
]

// Only good reviews can be added; the app says that they were selected.
export const makeReview = () => ({ id: uid('review'), author: '', rating: 5, text: '' })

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
    hint: 'The row of coloured cards (Custom bouquet, Same day, By occasion…).',
    single: true,
    make: () => ({ id: uid('quick'), type: 'quickActions', enabled: true }),
  },
  categories: {
    label: 'Categories',
    hint: 'A grid of collections. Automatic from Shopify, or hand-picked.',
    make: () => ({ id: uid('cats'), type: 'categories', enabled: true, title: 'Shop by Category', source: 'auto', columns: 2, items: [] }),
  },
  offers: {
    label: 'Offers & promotions',
    hint: 'Promotion cards with a discount code and dates.',
    make: () => ({ id: uid('offers'), type: 'offers', enabled: true, title: 'Offers for you', items: [makeOffer()] }),
  },
  image: {
    label: 'Image',
    hint: 'One picture, which can open something when tapped.',
    make: () => ({ id: uid('image'), type: 'image', enabled: true, image: '', size: 'wide', link: { type: 'none' } }),
  },
  text: {
    label: 'Text',
    hint: 'A heading, a paragraph and an optional button.',
    make: () => ({ id: uid('text'), type: 'text', enabled: true, title: 'Your heading', body: '', align: 'left', button: '', link: { type: 'none' } }),
  },
  video: {
    label: 'Video',
    hint: 'A cover picture with a play button. It opens your YouTube or web video.',
    make: () => ({ id: uid('video'), type: 'video', enabled: true, title: '', image: '', url: '' }),
  },
  countdown: {
    label: 'Countdown timer',
    hint: 'Counts down to a day and time, then disappears.',
    make: () => ({ id: uid('timer'), type: 'countdown', enabled: true, title: 'Sale ends in', endsAt: '', color: '#d60407', link: { type: 'none' } }),
  },
  tiles: {
    label: 'Collection tiles',
    hint: 'Small pictures with a name below, in a row or a grid.',
    make: () => ({ id: uid('tiles'), type: 'tiles', enabled: true, title: 'Shop by flower', layout: 'row', columns: 3, items: [] }),
  },
  reviews: {
    label: 'Google reviews',
    hint: 'Good reviews you copy from Google Maps, with a button to see them all there.',
    make: () => ({ id: uid('reviews'), type: 'reviews', enabled: true, title: 'What our customers say', url: '', items: [] }),
  },
  spacer: {
    label: 'Space or line',
    hint: 'Empty space between sections, with or without a thin line.',
    make: () => ({ id: uid('space'), type: 'spacer', enabled: true, height: 24, line: false }),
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
            title: b.title ?? 'New Year Special',
            subtitle: b.subtitle ?? 'Start 2027 with fresh flowers',
            image: b.image || DEFAULT_BANNER_IMAGE,
            link: b.collection ? { type: 'collection', value: b.collection } : banner ? { type: 'screen', value: '/category' } : { type: 'collection', value: 'new-year-collection' },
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

// Time left on a countdown. The day and time are UAE time (YYYY-MM-DDTHH:MM).
export const timeLeft = (endsAt, now = Date.now()) => Math.max(0, (Date.parse(`${endsAt}:00+04:00`) || 0) - now)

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
// `pageIds` are the pages made in the App builder, to catch links to a deleted one.
export function homeProblems(home, pageIds) {
  const out = []
  for (const s of home.sections) {
    const name = s.title || SECTION_TYPES[s.type]?.label
    if (s.type === 'slider') s.slides.forEach((x, i) => !x.image && x.enabled && out.push(`${name}: banner ${i + 1} needs an image`))
    if (s.type === 'products' && s.enabled && !s.collection) out.push(`${name}: choose a collection`)
    if (s.type === 'categories' && s.source === 'custom' && s.enabled && !s.items.length) out.push(`${name}: add at least one category`)
    if (s.type === 'announcement' && s.enabled && !s.text.trim()) out.push('Announcement bar: add some text')
    if (s.type === 'image' && s.enabled && !s.image) out.push('Image: add a picture')
    if (s.type === 'text' && s.enabled && !s.title.trim() && !s.body.trim()) out.push('Text: write a heading or a paragraph')
    if (s.type === 'video' && s.enabled && !s.image) out.push('Video: add a cover picture')
    if (s.type === 'video' && s.enabled && !/^https:\/\/\S+$/i.test(s.url)) out.push('Video: paste a link that starts with https://')
    if (s.type === 'countdown' && s.enabled && !s.endsAt) out.push(`${name}: choose when it ends`)
    if (s.type === 'tiles' && s.enabled && !s.items.length) out.push(`${name}: add at least one tile`)
    if (s.type === 'reviews' && s.enabled) {
      if (!s.items.length) out.push(`${name}: add at least one review`)
      if (s.items.some((x) => !x.author.trim() || !x.text.trim())) out.push(`${name}: every review needs the customer's name and the review text`)
      if (s.url && !/^https:\/\/\S+$/i.test(s.url)) out.push(`${name}: the Google Maps link must start with https://`)
    }
    if (pageIds && s.enabled) {
      const links = [s, ...(s.slides || []), ...(s.items || [])].map((x) => x.link)
      if (links.some((l) => l?.type === 'page' && !pageIds.includes(l.value))) out.push(`${name}: a link opens a page that doesn't exist. Choose another`)
    }
    for (const x of [...(s.slides || []), ...(s.type === 'offers' ? s.items : [])]) {
      if (x.startsAt && x.endsAt && x.endsAt < x.startsAt) out.push(`${name}: "${x.title}" ends before it starts`)
    }
  }
  return out
}
