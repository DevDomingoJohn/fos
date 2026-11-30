export const ORDER_STATUS = {
  pending: {
    label: 'Pending',
    description: 'We received your order and queued it for the kitchen.',
    tone: 'saffron',
  },
  preparing: {
    label: 'Preparing',
    description: 'Your food is on the pass being cooked to order.',
    tone: 'ink',
  },
  out_for_delivery: {
    label: 'Out for delivery',
    description: 'Your rider has picked up the order.',
    tone: 'chili',
  },
  delivered: {
    label: 'Delivered',
    description: 'Enjoy your meal.',
    tone: 'moss',
  },
  cancelled: {
    label: 'Cancelled',
    description: 'This order was cancelled.',
    tone: 'muted',
  },
  rejected: {
    label: 'Rejected',
    description: 'The kitchen could not accept this order.',
    tone: 'muted',
  },
}

export const ORDER_STATUS_ORDER = [
  'pending',
  'preparing',
  'out_for_delivery',
  'delivered',
]

export const TERMINAL_STATUSES = ['delivered', 'cancelled', 'rejected']

export const ACTIVE_STATUSES = ['pending', 'preparing', 'out_for_delivery']

export const STATUS_TRANSITIONS = {
  pending: ['preparing', 'rejected', 'cancelled'],
  preparing: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
  rejected: [],
}

// Seed fallback only. Categories are managed from the admin console and read from the API.
export const MENU_CATEGORIES = [
  'Starters',
  'Rice & Grills',
  'Noodles',
  'Desserts',
  'Drinks',
]

export const REPORT_RANGES = [
  { id: 'daily', label: 'Daily', hint: 'Today only' },
  { id: 'weekly', label: 'Weekly', hint: 'Last 7 days' },
  { id: 'monthly', label: 'Monthly', hint: 'This month' },
  { id: 'yearly', label: 'Yearly', hint: 'This year' },
]

export const REPORT_TYPES = [
  {
    id: 'sales',
    label: 'Sales report',
    short: 'Sales',
    icon: 'cash',
    blurb: 'Daily takings, food sales, and delivery fees.',
  },
  {
    id: 'orders',
    label: 'Order report',
    short: 'Orders',
    icon: 'receipt',
    blurb: 'How tickets ended up, grouped by status.',
  },
  {
    id: 'best-sellers',
    label: 'Best selling items',
    short: 'Best sellers',
    icon: 'flame',
    blurb: 'Dishes ranked by quantity sold and revenue.',
  },
  {
    id: 'history',
    label: 'Order history',
    short: 'History',
    icon: 'clock',
    blurb: 'Every ticket in the period, newest first.',
  },
]

export const DELIVERY_FEE = 49
export const FREE_DELIVERY_MIN = 1000
export const MAX_QTY = 20

export const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on delivery',
    hint: 'Pay the rider when your food arrives.',
  },
  {
    id: 'gcash',
    label: 'GCash',
    hint: 'Send payment to 0917 000 0000 after confirming.',
  },
  {
    id: 'card',
    label: 'Card',
    hint: 'Mock card payment for this demo.',
  },
]

export const CANCEL_REASONS = [
  'Changed my mind',
  'Ordered by mistake',
  'Waiting too long',
  'Found another option',
  'Other',
]

export const REVIEW_RATING_LABELS = {
  1: 'Not for me',
  2: 'Could be better',
  3: 'Solid',
  4: 'Really good',
  5: 'Perfect',
}
