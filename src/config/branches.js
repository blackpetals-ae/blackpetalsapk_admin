// The 6 Black Petals branches. Used for branch dashboards, pickup choice in the app,
// and nearest-branch routing for delivery orders.
// mapQuery = the same Google Maps search the website footer uses (blackpetals.ae).
// lat/lng decoded from the shop Plus Codes the owner supplied (2026-12-12).
// All 6 pins confirmed.

export const BRANCHES = [
  { id: 'al-wasl', mapQuery: 'Black Petals Flowers Al Wasl Dubai UAE', name: 'Al Wasl Shop', emirate: 'Dubai', phone: '+971585568110', lat: 25.236812, lng: 55.271813, plusCode: '67PC+PP Dubai', pinConfirmed: true },
  { id: 'liwan', mapQuery: 'Black Petals Flowers Liwan Dubai UAE', name: 'Liwan Shop', emirate: 'Dubai', phone: '+971585624110', lat: 25.114562, lng: 55.366312, plusCode: '4978+RG Dubai', pinConfirmed: true },
  { id: 'dip', mapQuery: 'Black Petals Flowers Dubai Investment Park UAE', name: 'DIP Shop', emirate: 'Dubai', phone: '+971585124110', lat: 24.995188, lng: 55.154687, plusCode: 'X5W3+3V Dubai', pinConfirmed: true },
  { id: 'sharjah', mapQuery: 'Black Petals Flowers Sharjah UAE', name: 'Sharjah Shop', emirate: 'Sharjah', phone: '+971585677110', lat: 25.306437, lng: 55.455813, plusCode: '8F44+H8 Sharjah', pinConfirmed: true },
  { id: 'abu-dhabi', mapQuery: 'Black Petals Flowers Abu Dhabi UAE', name: 'Abu Dhabi Shop', emirate: 'Abu Dhabi', phone: '+971569960377', lat: 24.479187, lng: 54.359563, plusCode: 'F9H5+MR Abu Dhabi', pinConfirmed: true },
  { id: 'al-ain', mapQuery: 'Black Petals Flowers Al Ain UAE', name: 'Al Ain Shop', emirate: 'Abu Dhabi', phone: '+971585978110', lat: 24.263062, lng: 55.765937, plusCode: '7Q78+69 Al Ain', pinConfirmed: true },
]

export const OPENING_HOURS = 'Mon – Sun: 8:00 AM – 3:00 AM'

export const branchById = (id) => BRANCHES.find((b) => b.id === id)

// Straight-line distance in km (haversine). Same formula the app will use.
export function distanceKm(a, b) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function nearestBranch(point) {
  return BRANCHES.reduce((best, b) => (distanceKm(point, b) < distanceKm(point, best) ? b : best))
}
