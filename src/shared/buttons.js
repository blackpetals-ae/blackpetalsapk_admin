// How the app's main buttons look. Must match the app's lib/buttons.ts, which draws them.
// Sizes are a percent of the app's standard size. An empty color means the app's red.

export const BUTTON_MIN = 70
export const APP_RED = '#d60407'
export const SHAPES = [['round', 'Round'], ['rounded', 'Soft corners'], ['square', 'Square']]

const STANDARD = { size: 100, color: '', shape: 'round', label: true }

// `max` is the largest size that still fits on a small phone. `colorName` says what the color changes;
// buttons without it have no color choice. `onWhite` means the color is seen on white.
export const BUTTONS = [
  { key: 'homeFilter', label: 'Filter button on the home page', where: 'Next to the search box.', max: 130, colorName: 'Button colour' },
  { key: 'listFilter', label: 'Filter button on the flowers list', where: 'Floats at the bottom right of every list of flowers.', max: 130, colorName: 'Button colour', canHideLabel: true },
  { key: 'header', label: 'Top buttons on the home page', where: 'Menu, language, bell and cart.', max: 115, colorName: 'Icon colour', onWhite: true },
  { key: 'custom', label: 'Custom button', where: 'The big round button in the middle of the bottom bar.', max: 120, colorName: 'Button colour' },
  { key: 'quickAdd', label: 'Quick add button (+)', where: 'On each flower in a list.', max: 130, colorName: 'Button colour' },
  { key: 'photo', label: 'Buttons on the product photo', where: 'Back, share and heart.', max: 130 },
  { key: 'buy', label: 'Buy Now and Add to Cart', where: 'At the bottom of every product page.', max: 120, colorName: 'Button colour', onWhite: true },
  { key: 'checkout', label: 'Proceed to Checkout', where: 'At the bottom of the cart.', max: 115, colorName: 'Button colour' },
]

export const withButtonDefaults = (saved) =>
  Object.fromEntries(BUTTONS.map(({ key }) => [key, { ...STANDARD, ...saved?.[key] }]))

export const isStandard = (b) => Object.keys(STANDARD).every((k) => b[k] === STANDARD[k])
export const standardButton = () => ({ ...STANDARD })

function brightness(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Under 3:1 against white, an icon or outline is hard to see.
export const tooLightOnWhite = (hex) => !!hex && 1.05 / (brightness(hex) + 0.05) < 3

// The same numbers the app works out for a button.
export function drawButton(b) {
  const px = (n) => (n * b.size) / 100
  const fill = b.color || APP_RED
  return {
    px,
    radius: (round) => (b.shape === 'round' ? px(round) : b.shape === 'rounded' ? px(round * 0.45) : 0),
    fill,
    ink: brightness(fill) > 0.4 ? '#1c0d15' : '#ffffff',
    label: b.label,
  }
}

export function buttonProblems(buttons) {
  const bad = BUTTONS.find(({ key, max }) => {
    const b = buttons[key]
    return !(b.size >= BUTTON_MIN && b.size <= max) || (b.color && !/^#[0-9a-f]{6}$/i.test(b.color)) || !SHAPES.some(([s]) => s === b.shape)
  })
  return bad ? [`Check the size and colour of “${bad.label}”`] : []
}
