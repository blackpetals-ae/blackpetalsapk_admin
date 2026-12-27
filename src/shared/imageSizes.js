// The best size, in pixels, for each picture uploaded in App pages.
// The shapes come from how the customer app draws them (components/home/HomeSections.tsx);
// change them here if they change there. The app crops anything of another shape to fit.
import { IMAGE_SIZES } from './homeLayout'

// The app's banner height follows the phone's height, so its shape varies a little:
// about 3:2 on most phones, wider on short ones.
const BANNER = [1200, 800]
const OFFER = [480, 620] // the strip on the right of the card, 96 × 124 in the app
const CATEGORY = [800, 1000]
const TILE = [600, 600]
const VIDEO = [1200, 675]

export function bestImageSize(section) {
  switch (section.type) {
    case 'slider':
      return BANNER
    case 'offers':
      return OFFER
    case 'categories':
      return CATEGORY
    case 'tiles':
      return TILE
    case 'video':
      return VIDEO
    case 'image': {
      const [, , ratio] = IMAGE_SIZES.find(([k]) => k === section.size) ?? IMAGE_SIZES[1]
      return [1200, Math.round(1200 / ratio)]
    }
  }
}
