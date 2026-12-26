// The shared "contract" between the Black Petals mobile app and this portal.
// Both sides must use exactly these keys and statuses so data lines up.

// Order-level custom attributes the app writes at checkout (lib/account.ts → createShopifyCart).
export const ORDER_ATTR = {
  deliveryDate: 'Delivery Date', // existing in app
  deliveryTime: 'Delivery Time', // existing in app (one of TIME_SLOTS)
  recipientName: 'Recipient Name', // existing in app
  recipientPhone: 'Recipient Phone', // existing in app
  deliveryAddress: 'Delivery Address', // existing in app
  // --- to be added to the app (branch routing) ---
  fulfilmentType: 'Fulfilment Type', // "Delivery" | "Pickup"
  branch: 'Branch', // branch id, e.g. "al-wasl"
  location: 'Delivery Location', // "lat,lng" from the customer's map pin
}

// Line-item attribute for the card message (existing in app).
export const LINE_ATTR_MESSAGE = 'Message'

// Delivery slots and emirates currently hard-coded in app/checkout.tsx.
export const TIME_SLOTS = ['9 AM – 1 PM', '1 PM – 5 PM', '5 PM – 9 PM']
export const EMIRATES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']

// Order statuses. Labels match what the customer sees in the app (app/myorders.tsx, trackorder.tsx).
// "shopify" says how the portal sets it in Shopify so the app shows the same thing.
export const STATUSES = {
  preparing: { label: 'Preparing', shopify: 'Unfulfilled (default for new orders)' },
  out_for_delivery: { label: 'Out for delivery', shopify: 'Fulfillment event OUT_FOR_DELIVERY' },
  ready_for_pickup: { label: 'Ready for pickup', shopify: 'Fulfillment event READY_FOR_PICKUP' },
  delivered: { label: 'Delivered', shopify: 'Fulfillment event DELIVERED / picked up' },
  cancelled: { label: 'Cancelled', shopify: 'Order refunded or voided' },
}

export const CURRENCY = 'AED'
export const formatAED = (n) =>
  `AED ${Number(n).toLocaleString('en-AE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
