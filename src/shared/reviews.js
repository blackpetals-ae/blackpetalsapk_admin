// Google reviews of one shop. Only good reviews are shown, and the app and the preview say so,
// because Google asks for a clear notice when reviews are filtered or sorted.
export const MIN_RATING = 4

export const isPlaceId = (v) => typeof v === 'string' && /^[\w-]{10,300}$/.test(v)
