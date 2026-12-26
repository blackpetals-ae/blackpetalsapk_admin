// Defaults for the settings the portal controls in the app. Must match the app's lib/appConfig.ts.
import { BRANCHES, OPENING_HOURS } from '../config/branches.js'
import { TIME_SLOTS, EMIRATES } from '../config/appContract.js'
import { defaultHome, DEFAULT_BANNER_IMAGE } from './homeLayout.js'
import { DEFAULT_CONTROLS, withControlDefaults } from './appControls.js'

export const DEFAULT_APP_CONFIG = {
  timeSlots: TIME_SLOTS,
  emirates: EMIRATES,
  pickupEnabled: true,
  banner: {
    enabled: true,
    title: "Valentine's Special",
    subtitle: 'Get 25% Off Today',
    image: DEFAULT_BANNER_IMAGE,
    collection: '',
  },
  home: defaultHome(),
  ...structuredClone(DEFAULT_CONTROLS),
  branches: BRANCHES.map(({ id, name, emirate, phone, lat, lng }) => ({ id, name, emirate, phone, hours: OPENING_HOURS, lat, lng })),
}

// Fill in anything a saved config is missing (older saves have no home layout).
export function withDefaults(saved) {
  const c = { ...DEFAULT_APP_CONFIG, ...(saved || {}), ...withControlDefaults(saved || {}) }
  if (!c.home?.sections?.length) c.home = defaultHome(saved?.banner)
  return c
}
