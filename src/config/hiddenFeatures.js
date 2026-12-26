// Controls that are hidden in App Studio for now. The code stays: change `true` to `false`
// to bring one back. Hiding a control never changes its saved value, and publishing keeps
// sending that value to the app.
const HIDDEN = {
  pauseOrders: true, // Ordering: Taking orders
  deliveryDates: true, // Ordering: Delivery dates
  timeSlots: true, // Ordering: Delivery & pickup time slots
  deliveryAreas: true, // Ordering: Where we deliver, and pickup
  cartCheckout: true, // Ordering: Cart & checkout
  cardMessage: true, // Product & cart: Card message
}

export const isShown = (feature) => !HIDDEN[feature]

const ORDERING = ['pauseOrders', 'deliveryDates', 'timeSlots', 'deliveryAreas', 'cartCheckout']

// A settings tab disappears when everything on it is hidden.
export const isTabShown = (tab) => tab !== 'ordering' || ORDERING.some(isShown)
