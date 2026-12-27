import {
  Megaphone, GalleryHorizontal, Zap, LayoutGrid, BadgePercent, ShoppingBasket, ImageIcon, Type, CirclePlay, Timer,
  CircleDot, SeparatorHorizontal, Images, Tag, AlignLeft, Gift, MessageSquare, Grid2x2, ShoppingCart, Ticket, Receipt, Puzzle, Star,
} from 'lucide-react'

export const SECTION_ICONS = {
  announcement: Megaphone, slider: GalleryHorizontal, quickActions: Zap, categories: LayoutGrid, offers: BadgePercent,
  products: ShoppingBasket, image: ImageIcon, text: Type, video: CirclePlay, countdown: Timer, tiles: CircleDot, spacer: SeparatorHorizontal, reviews: Star,
}

const PART_ICONS = {
  gallery: Images, title: Tag, description: AlignLeft, addOns: Gift, message: MessageSquare,
  grid: Grid2x2, items: ShoppingCart, coupon: Ticket, totals: Receipt,
}

export const iconFor = (s) => (s.type === 'part' ? PART_ICONS[s.part] : SECTION_ICONS[s.type]) ?? Puzzle
