import { DELIVERY_FEE, FREE_DELIVERY_MIN } from './constants.js'

export function cartSummary(items = []) {
  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const deliveryFee = items.length === 0 || subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE
  return {
    count,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    freeDeliveryGap: Math.max(0, FREE_DELIVERY_MIN - subtotal),
  }
}
