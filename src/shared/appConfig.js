// Defaults for the settings the portal controls in the app. Must match the app's lib/appConfig.ts.
import { BRANCHES, OPENING_HOURS } from '../config/branches.js'
import { TIME_SLOTS, EMIRATES } from '../config/appContract.js'
import { defaultHome, DEFAULT_BANNER_IMAGE } from './homeLayout.js'
import { withPageDefaults } from './pages.js'
import { DEFAULT_CONTROLS, withControlDefaults } from './appControls.js'

export const DEFAULT_APP_CONFIG = {
  timeSlots: TIME_SLOTS,
  emirates: EMIRATES,
  pickupEnabled: true,
  banner: {
    enabled: true,
    title: 'New Year Special',
    subtitle: 'Start 2027 with fresh flowers',
    image: DEFAULT_BANNER_IMAGE,
    collection: 'new-year-collection',
  },
  home: defaultHome(),
  pages: withPageDefaults(),
  ...structuredClone(DEFAULT_CONTROLS),
  branches: BRANCHES.map(({ id, name, emirate, phone, lat, lng }) => ({ id, name, emirate, phone, hours: OPENING_HOURS, lat, lng })),
}

// Fill in anything a saved config is missing (older saves have no home layout).
export function withDefaults(saved) {
  const c = { ...DEFAULT_APP_CONFIG, ...(saved || {}), ...withControlDefaults(saved || {}) }
  if (!c.home?.sections?.length) c.home = defaultHome(saved?.banner)
  c.pages = withPageDefaults(c.pages)
  return c
}
