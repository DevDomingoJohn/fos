import {
  ACTIVE_STATUSES,
  DELIVERY_FEE,
  FREE_DELIVERY_MIN,
  MAX_QTY,
  ORDER_STATUS,
  STATUS_TRANSITIONS,
} from '../../lib/constants.js'
import {
  isEmail,
  isPhone,
  normalizePhone,
  validateCategory,
  validateCheckout,
  validateMenuItem,
} from '../../lib/validation.js'

export class ApiError extends Error {
  constructor(status, message, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const RIDERS = [
  { name: 'Rico Bautista', phone: '09176543210', vehicle: 'Honda Click · NCR 4821' },
  { name: 'Dennis Ocampo', phone: '09174567890', vehicle: 'Yamaha Mio · NCR 1934' },
  { name: 'Liza Mercado', phone: '09173456789', vehicle: 'Honda Beat · NCR 7712' },
]

function publicUser(user) {
  const { password: _password, ...rest } = user
  return rest
}

function tokenFor(user) {
  return `fos.${user.id}.${Date.now().toString(36)}`
}

export function authUser(ctx, role = null) {
  const headers = ctx.config.headers
  const header =
    typeof headers?.get === 'function' ? headers.get('Authorization') : headers?.Authorization
  if (!header?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Please sign in to continue.')
  }
  const [, userId] = header.slice(7).split('.')
  const user = ctx.db.users.find((entry) => entry.id === userId)
  if (!user) {
    throw new ApiError(401, 'Your session has expired. Please sign in again.')
  }
  if (role && user.role !== role) {
    throw new ApiError(403, 'You do not have permission to do that.')
  }
  return user
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function nextOrderNumber(db) {
  const highest = db.orders.reduce((max, order) => {
    const numeric = Number(String(order.orderNumber).split('-')[1])
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max
  }, 1000)
  return `FOS-${highest + 1}`
}

function decorateOrder(order, db) {
  const customer = db.users.find((user) => user.id === order.userId)
  return {
    ...order,
    customer: customer
      ? { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone }
      : null,
  }
}

function restock(db, order) {
  for (const line of order.items) {
    const dish = db.menu.find((item) => item.id === line.menuItemId)
    if (dish) {
      dish.stock += line.qty
      dish.available = true
    }
  }
}

function isSameDay(isoA, dateB) {
  const a = new Date(isoA)
  return (
    a.getFullYear() === dateB.getFullYear() &&
    a.getMonth() === dateB.getMonth() &&
    a.getDate() === dateB.getDate()
  )
}

/* ------------------------------- auth ------------------------------- */

function login(ctx) {
  const { email = '', password = '' } = ctx.body
  const errors = {}
  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!isEmail(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  const user = ctx.db.users.find(
    (entry) => entry.email.toLowerCase() === email.trim().toLowerCase(),
  )
  if (!user || user.password !== password) {
    throw new ApiError(401, 'Invalid email or password.')
  }
  if (ctx.body.scope === 'admin' && user.role !== 'admin') {
    throw new ApiError(401, 'These credentials are not for the admin console.')
  }
  return { data: { token: tokenFor(user), user: publicUser(user) } }
}

function register(ctx) {
  const { name = '', email = '', phone = '', address = '', password = '' } = ctx.body
  const errors = {}
  if (!name.trim()) errors.name = 'Tell us your name.'
  else if (name.trim().length < 2) errors.name = 'Use at least 2 characters.'

  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!isEmail(email)) errors.email = 'Enter a valid email address.'

  if (!phone.trim()) errors.phone = 'Enter a mobile number.'
  else if (!isPhone(phone)) errors.phone = 'Use a PH mobile number, like 0917 123 4567.'

  if (!address.trim()) errors.address = 'Enter your delivery address.'
  else if (address.trim().length < 10) errors.address = 'Add more detail — street, barangay, city.'

  if (!password) errors.password = 'Create a password.'
  else if (password.length < 8) errors.password = 'Use at least 8 characters.'

  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  const exists = ctx.db.users.some(
    (entry) => entry.email.toLowerCase() === email.trim().toLowerCase(),
  )
  if (exists) {
    throw new ApiError(409, 'This email is already registered.', {
      email: 'An account with this email already exists.',
    })
  }

  const user = {
    id: `u-${Date.now().toString(36)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: normalizePhone(phone),
    address: address.trim(),
    role: 'customer',
    password,
    createdAt: new Date().toISOString(),
  }
  ctx.db.users.push(user)
  ctx.dirty = true
  return { status: 201, data: { user: publicUser(user) } }
}

function me(ctx) {
  const user = authUser(ctx)
  return { data: { user: publicUser(user) } }
}

function updateMe(ctx) {
  const user = authUser(ctx)
  const { name, phone, address, password } = ctx.body
  const errors = {}

  if (name !== undefined) {
    if (!String(name).trim()) errors.name = 'Name cannot be empty.'
    else if (String(name).trim().length < 2) errors.name = 'Use at least 2 characters.'
  }
  if (phone !== undefined) {
    if (!String(phone).trim()) errors.phone = 'Enter a mobile number.'
    else if (!isPhone(phone)) errors.phone = 'Use a PH mobile number, like 0917 123 4567.'
  }
  if (address !== undefined) {
    if (!String(address).trim()) errors.address = 'Enter your delivery address.'
    else if (String(address).trim().length < 10)
      errors.address = 'Add more detail — street, barangay, city.'
  }
  if (password) {
    if (password.length < 8) errors.password = 'Use at least 8 characters.'
  }

  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  if (name !== undefined) user.name = String(name).trim()
  if (phone !== undefined) user.phone = normalizePhone(phone)
  if (address !== undefined) user.address = String(address).trim()
  if (password) user.password = password
  ctx.dirty = true
  return { data: { user: publicUser(user) } }
}

/* ------------------------------- menu ------------------------------- */

function listMenu(ctx) {
  const {
    search = '',
    category = '',
    availability = 'all',
    sort = 'recommended',
    featured,
  } = ctx.query
  let items = [...ctx.db.menu]

  const term = String(search).trim().toLowerCase()
  if (term) {
    items = items.filter((item) =>
      [item.name, item.description, item.category, ...(item.tags ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }
  if (category) items = items.filter((item) => item.category === category)
  if (availability === 'available') items = items.filter((item) => item.available)
  if (availability === 'soldout') items = items.filter((item) => !item.available)
  if (featured === 'true') items = items.filter((item) => item.featured)

  switch (sort) {
    case 'price-asc':
      items.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      items.sort((a, b) => b.price - a.price)
      break
    case 'name':
      items.sort((a, b) => a.name.localeCompare(b.name))
      break
    default:
      items.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.available) - Number(a.available) ||
          a.name.localeCompare(b.name),
      )
  }

  return {
    data: {
      items,
      categories: ctx.db.categories.map((category) => category.name),
      meta: { total: items.length },
    },
  }
}

function getMenuItem(ctx) {
  const item = ctx.db.menu.find((entry) => entry.id === ctx.params[0])
  if (!item) throw new ApiError(404, 'That dish is no longer on the menu.')
  return { data: { item } }
}

function normalizeMenuPayload(body) {
  return {
    ...body,
    tags: Array.isArray(body.tags)
      ? body.tags
      : String(body.tags ?? '')
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
    price: Number(body.price),
    stock: Number(body.stock),
    prepMinutes: Number(body.prepMinutes),
  }
}

function createMenuItem(ctx) {
  authUser(ctx, 'admin')
  const payload = normalizeMenuPayload(ctx.body)
  const errors = validateMenuItem({
    ...payload,
    price: String(payload.price),
    stock: String(payload.stock),
    prepMinutes: String(payload.prepMinutes),
  })
  if (!ctx.db.categories.some((category) => category.name === payload.category)) {
    errors.category = 'Choose one of your food categories.'
  }
  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  const baseSlug = slugify(payload.name)
  let slug = baseSlug
  let suffix = 2
  while (ctx.db.menu.some((item) => item.slug === slug)) {
    slug = `${baseSlug}-${suffix++}`
  }

  const item = {
    id: `m-${Date.now().toString(36)}`,
    name: payload.name.trim(),
    slug,
    description: payload.description.trim(),
    price: payload.price,
    category: payload.category,
    image: payload.image?.trim() || '',
    tags: payload.tags,
    available: payload.stock > 0 ? payload.available !== false : false,
    stock: payload.stock,
    prepMinutes: payload.prepMinutes,
    featured: Boolean(payload.featured),
  }
  ctx.db.menu.push(item)
  ctx.dirty = true
  return { status: 201, data: { item } }
}

function updateMenuItem(ctx) {
  authUser(ctx, 'admin')
  const item = ctx.db.menu.find((entry) => entry.id === ctx.params[0])
  if (!item) throw new ApiError(404, 'That dish is no longer on the menu.')

  const payload = normalizeMenuPayload({ ...item, ...ctx.body })
  const errors = validateMenuItem({
    ...payload,
    price: String(payload.price),
    stock: String(payload.stock),
    prepMinutes: String(payload.prepMinutes),
  })
  if (!ctx.db.categories.some((category) => category.name === payload.category)) {
    errors.category = 'Choose one of your food categories.'
  }
  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  Object.assign(item, {
    name: payload.name.trim(),
    description: payload.description.trim(),
    price: payload.price,
    category: payload.category,
    image: payload.image?.trim() || '',
    tags: payload.tags,
    stock: payload.stock,
    prepMinutes: payload.prepMinutes,
    available: payload.stock > 0 ? payload.available !== false : false,
    featured: Boolean(payload.featured),
  })
  ctx.dirty = true
  return { data: { item } }
}

function deleteMenuItem(ctx) {
  authUser(ctx, 'admin')
  const item = ctx.db.menu.find((entry) => entry.id === ctx.params[0])
  if (!item) throw new ApiError(404, 'That dish is no longer on the menu.')

  const inActiveOrder = ctx.db.orders.some(
    (order) => ACTIVE_STATUSES.includes(order.status) && order.items.some((line) => line.menuItemId === item.id),
  )
  if (inActiveOrder) {
    throw new ApiError(409, 'This dish is part of an active order. Mark it unavailable instead.')
  }

  ctx.db.menu = ctx.db.menu.filter((entry) => entry.id !== item.id)
  ctx.dirty = true
  return { data: { id: item.id } }
}

/* ----------------------------- categories ---------------------------- */

function listCategories(ctx) {
  const items = ctx.db.categories.map((category) => ({
    ...category,
    itemCount: ctx.db.menu.filter((item) => item.category === category.name).length,
  }))
  items.sort((a, b) => a.name.localeCompare(b.name))
  return { data: { items } }
}

function createCategory(ctx) {
  authUser(ctx, 'admin')
  const name = String(ctx.body.name ?? '').trim()
  const description = String(ctx.body.description ?? '').trim()
  const errors = validateCategory({ name, description })
  if (ctx.db.categories.some((category) => category.name.toLowerCase() === name.toLowerCase())) {
    errors.name = 'A category with this name already exists.'
  }
  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  const category = {
    id: `c-${Date.now().toString(36)}`,
    name,
    description,
    createdAt: new Date().toISOString(),
  }
  ctx.db.categories.push(category)
  ctx.dirty = true
  return { status: 201, data: { item: { ...category, itemCount: 0 } } }
}

function updateCategory(ctx) {
  authUser(ctx, 'admin')
  const category = ctx.db.categories.find((entry) => entry.id === ctx.params[0])
  if (!category) throw new ApiError(404, 'That category no longer exists.')

  const name = String(ctx.body.name ?? category.name).trim()
  const description = String(ctx.body.description ?? category.description).trim()
  const errors = validateCategory({ name, description })
  if (
    ctx.db.categories.some(
      (entry) =>
        entry.id !== category.id && entry.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    errors.name = 'A category with this name already exists.'
  }
  if (Object.keys(errors).length) {
    throw new ApiError(422, 'Please check the highlighted fields.', errors)
  }

  const previousName = category.name
  category.name = name
  category.description = description
  if (previousName !== name) {
    for (const item of ctx.db.menu) {
      if (item.category === previousName) item.category = name
    }
  }
  ctx.dirty = true
  return {
    data: {
      item: {
        ...category,
        itemCount: ctx.db.menu.filter((item) => item.category === name).length,
      },
    },
  }
}

function deleteCategory(ctx) {
  authUser(ctx, 'admin')
  const category = ctx.db.categories.find((entry) => entry.id === ctx.params[0])
  if (!category) throw new ApiError(404, 'That category no longer exists.')

  const used = ctx.db.menu.filter((item) => item.category === category.name).length
  if (used > 0) {
    throw new ApiError(
      409,
      `Move or delete the ${used} dish${used === 1 ? '' : 'es'} in this category first.`,
    )
  }

  ctx.db.categories = ctx.db.categories.filter((entry) => entry.id !== category.id)
  ctx.dirty = true
  return { data: { id: category.id } }
}

/* ------------------------------- orders ------------------------------ */

function listOrders(ctx) {
  const user = authUser(ctx)
  const isAdmin = user.role === 'admin'
  const { status = '', search = '' } = ctx.query

  const scoped = isAdmin
    ? ctx.db.orders
    : ctx.db.orders.filter((order) => order.userId === user.id)

  const counts = { all: scoped.length }
  for (const order of scoped) {
    counts[order.status] = (counts[order.status] ?? 0) + 1
  }
  counts.active = scoped.filter((order) => ACTIVE_STATUSES.includes(order.status)).length

  let items = [...scoped]
  if (status === 'active') items = items.filter((order) => ACTIVE_STATUSES.includes(order.status))
  else if (status === 'completed') items = items.filter((order) => order.status === 'delivered')
  else if (status === 'cancelled')
    items = items.filter((order) => ['cancelled', 'rejected'].includes(order.status))
  else if (status) items = items.filter((order) => order.status === status)

  const term = String(search).trim().toLowerCase()
  if (term) {
    items = items.filter((order) => {
      const customer = ctx.db.users.find((entry) => entry.id === order.userId)
      return [order.orderNumber, customer?.name, customer?.email]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }

  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return {
    data: {
      items: items.map((order) => decorateOrder(order, ctx.db)),
      counts,
    },
  }
}

function getOrder(ctx) {
  const user = authUser(ctx)
  const order = ctx.db.orders.find((entry) => entry.id === ctx.params[0])
  if (!order) throw new ApiError(404, 'Order not found.')
  if (user.role !== 'admin' && order.userId !== user.id) {
    throw new ApiError(403, 'You do not have access to this order.')
  }
  return { data: { order: decorateOrder(order, ctx.db) } }
}

function createOrder(ctx) {
  const user = authUser(ctx)
  const { items = [], delivery = {} } = ctx.body

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(422, 'Your bag is empty.')
  }

  const deliveryErrors = validateCheckout(delivery)
  if (Object.keys(deliveryErrors).length) {
    throw new ApiError(422, 'Please check your delivery details.', deliveryErrors)
  }

  const lines = []
  const unavailable = []

  for (const entry of items) {
    const dish = ctx.db.menu.find((item) => item.id === entry.menuItemId)
    const qty = Number(entry.qty)

    if (!dish) {
      unavailable.push(entry.name ?? 'An item')
      continue
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      throw new ApiError(422, `Quantity for ${dish.name} must be between 1 and ${MAX_QTY}.`)
    }
    if (!dish.available || dish.stock < qty) {
      unavailable.push(dish.name)
      continue
    }
    lines.push({
      menuItemId: dish.id,
      name: dish.name,
      price: dish.price,
      qty,
      image: dish.image,
    })
  }

  if (unavailable.length) {
    throw new ApiError(
      409,
      `Not enough stock for: ${[...new Set(unavailable)].join(', ')}. Please update your bag.`,
      { unavailable: [...new Set(unavailable)] },
    )
  }

  for (const line of lines) {
    const dish = ctx.db.menu.find((item) => item.id === line.menuItemId)
    dish.stock -= line.qty
    if (dish.stock <= 0) {
      dish.stock = 0
      dish.available = false
    }
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
  const deliveryFee = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE
  const now = new Date().toISOString()

  const order = {
    id: `o-${Date.now().toString(36)}`,
    orderNumber: nextOrderNumber(ctx.db),
    userId: user.id,
    items: lines,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    delivery: {
      address: delivery.address.trim(),
      contact: normalizePhone(delivery.contact),
      paymentMethod: delivery.paymentMethod,
      notes: delivery.notes?.trim() ?? '',
    },
    status: 'pending',
    statusHistory: [{ status: 'pending', at: now }],
    rider: null,
    review: null,
    cancelReason: null,
    createdAt: now,
    updatedAt: now,
  }

  ctx.db.orders.push(order)
  ctx.dirty = true
  return { status: 201, data: { order: decorateOrder(order, ctx.db) } }
}

function cancelOrder(ctx) {
  const user = authUser(ctx)
  const order = ctx.db.orders.find((entry) => entry.id === ctx.params[0])
  if (!order) throw new ApiError(404, 'Order not found.')
  if (order.userId !== user.id) throw new ApiError(403, 'You do not have access to this order.')
  if (!['pending', 'preparing'].includes(order.status)) {
    throw new ApiError(409, 'This order can no longer be cancelled.')
  }

  const reason = ctx.body.reason?.trim() || 'Cancelled by customer'
  const now = new Date().toISOString()
  order.status = 'cancelled'
  order.cancelReason = reason
  order.updatedAt = now
  order.statusHistory.push({ status: 'cancelled', at: now, note: reason })
  restock(ctx.db, order)
  ctx.dirty = true
  return { data: { order: decorateOrder(order, ctx.db) } }
}

function updateOrderStatus(ctx) {
  authUser(ctx, 'admin')
  const order = ctx.db.orders.find((entry) => entry.id === ctx.params[0])
  if (!order) throw new ApiError(404, 'Order not found.')

  const target = ctx.body.status
  if (!STATUS_TRANSITIONS[order.status]?.includes(target)) {
    throw new ApiError(409, `An order that is ${order.status.replaceAll('_', ' ')} cannot move to ${String(target).replaceAll('_', ' ')}.`)
  }

  const reason = ctx.body.reason?.trim() ?? ''
  if (['cancelled', 'rejected'].includes(target) && !reason) {
    throw new ApiError(422, 'Add a short reason so the customer knows what happened.')
  }

  const now = new Date().toISOString()
  order.status = target
  order.updatedAt = now
  if (target === 'out_for_delivery' && !order.rider) {
    order.rider = RIDERS[Math.floor(Math.random() * RIDERS.length)]
  }
  if (['cancelled', 'rejected'].includes(target)) {
    order.cancelReason = reason
    restock(ctx.db, order)
  }
  order.statusHistory.push({ status: target, at: now, ...(reason ? { note: reason } : {}) })
  ctx.dirty = true
  return { data: { order: decorateOrder(order, ctx.db) } }
}

function submitReview(ctx) {
  const user = authUser(ctx)
  const order = ctx.db.orders.find((entry) => entry.id === ctx.params[0])
  if (!order) throw new ApiError(404, 'Order not found.')
  if (order.userId !== user.id) throw new ApiError(403, 'You do not have access to this order.')
  if (order.status !== 'delivered') {
    throw new ApiError(409, 'You can review an order once it has been delivered.')
  }
  if (order.review) throw new ApiError(409, 'You already reviewed this order.')

  const rating = Number(ctx.body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(422, 'Choose a rating from 1 to 5 stars.')
  }
  const comment = String(ctx.body.comment ?? '').trim()
  if (comment.length > 300) {
    throw new ApiError(422, 'Keep your review under 300 characters.')
  }

  order.review = { rating, comment, createdAt: new Date().toISOString() }
  order.updatedAt = order.review.createdAt
  ctx.dirty = true
  return { data: { order: decorateOrder(order, ctx.db) } }
}

/* ------------------------------- admin ------------------------------- */

function listUsers(ctx) {
  authUser(ctx, 'admin')
  const items = ctx.db.users.map((user) => {
    const orders = ctx.db.orders.filter((order) => order.userId === user.id)
    return {
      ...publicUser(user),
      orderCount: orders.length,
      totalSpent: orders
        .filter((order) => !['cancelled', 'rejected'].includes(order.status))
        .reduce((sum, order) => sum + order.total, 0),
    }
  })
  items.sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name))
  return { data: { items } }
}

function getUser(ctx) {
  authUser(ctx, 'admin')
  const user = ctx.db.users.find((entry) => entry.id === ctx.params[0])
  if (!user) throw new ApiError(404, 'That account no longer exists.')

  const orders = ctx.db.orders
    .filter((order) => order.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((order) => decorateOrder(order, ctx.db))
  const billable = orders.filter((order) => !['cancelled', 'rejected'].includes(order.status))
  const totalSpent = billable.reduce((sum, order) => sum + order.total, 0)

  return {
    data: {
      user: publicUser(user),
      orders,
      stats: {
        orderCount: orders.length,
        deliveredCount: orders.filter((order) => order.status === 'delivered').length,
        activeCount: orders.filter((order) => ACTIVE_STATUSES.includes(order.status)).length,
        cancelledCount: orders.filter((order) => ['cancelled', 'rejected'].includes(order.status))
          .length,
        totalSpent,
        averageOrder: billable.length ? totalSpent / billable.length : 0,
        lastOrderAt: orders[0]?.createdAt ?? null,
      },
    },
  }
}

/* ------------------------------ reports ------------------------------ */

function reportWindow(range) {
  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let from = new Date(startOfDay)
  let label = 'Today'
  let rangeLabel = 'Daily'

  if (range === 'weekly') {
    from.setDate(startOfDay.getDate() - 6)
    label = 'Last 7 days'
    rangeLabel = 'Weekly'
  } else if (range === 'monthly') {
    from = new Date(now.getFullYear(), now.getMonth(), 1)
    label = 'This month'
    rangeLabel = 'Monthly'
  } else if (range === 'yearly') {
    from = new Date(now.getFullYear(), 0, 1)
    label = 'This year'
    rangeLabel = 'Yearly'
  }

  return { from, to: now, label, rangeLabel }
}

function localDateKey(value) {
  const date = new Date(value)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function adminReports(ctx) {
  authUser(ctx, 'admin')
  const type = ['sales', 'orders', 'best-sellers', 'history'].includes(ctx.query.type)
    ? ctx.query.type
    : 'sales'
  const range = ['daily', 'weekly', 'monthly', 'yearly'].includes(ctx.query.range)
    ? ctx.query.range
    : 'daily'
  const { from, to, label, rangeLabel } = reportWindow(range)
  const inRange = ctx.db.orders.filter((order) => {
    const created = new Date(order.createdAt)
    return created >= from && created <= to
  })
  const billable = inRange.filter((order) => !['cancelled', 'rejected'].includes(order.status))
  const generatedAt = new Date().toISOString()

  let columns = []
  let rows = []
  let summary = []

  if (type === 'sales') {
    const buckets = new Map()
    for (const order of billable) {
      const key = localDateKey(order.createdAt)
      const bucket = buckets.get(key) ?? {
        date: key,
        orders: 0,
        items: 0,
        gross: 0,
        delivery: 0,
        total: 0,
      }
      bucket.orders += 1
      bucket.items += order.items.reduce((sum, line) => sum + line.qty, 0)
      bucket.gross += order.subtotal
      bucket.delivery += order.deliveryFee
      bucket.total += order.total
      buckets.set(key, bucket)
    }
    rows = [...buckets.values()]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((row) => ({ ...row, date: `${row.date}T00:00:00` }))
    columns = [
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'orders', label: 'Orders', format: 'number', align: 'right' },
      { key: 'items', label: 'Items', format: 'number', align: 'right' },
      { key: 'gross', label: 'Food sales', format: 'currency', align: 'right' },
      { key: 'delivery', label: 'Delivery', format: 'currency', align: 'right' },
      { key: 'total', label: 'Total', format: 'currency', align: 'right' },
    ]
    const total = billable.reduce((sum, order) => sum + order.total, 0)
    summary = [
      { key: 'orders', label: 'Orders', value: billable.length, format: 'number' },
      {
        key: 'items',
        label: 'Items sold',
        value: billable.reduce((sum, order) => sum + order.items.reduce((n, l) => n + l.qty, 0), 0),
        format: 'number',
      },
      { key: 'revenue', label: 'Total sales', value: total, format: 'currency' },
      {
        key: 'average',
        label: 'Average ticket',
        value: billable.length ? total / billable.length : 0,
        format: 'currency',
      },
    ]
  } else if (type === 'orders') {
    const buckets = new Map()
    for (const order of inRange) {
      const bucket = buckets.get(order.status) ?? { status: order.status, orders: 0, value: 0 }
      bucket.orders += 1
      bucket.value += order.total
      buckets.set(order.status, bucket)
    }
    rows = Object.keys(ORDER_STATUS)
      .filter((status) => buckets.has(status))
      .map((status) => buckets.get(status))
    columns = [
      { key: 'status', label: 'Status', format: 'status' },
      { key: 'orders', label: 'Orders', format: 'number', align: 'right' },
      { key: 'value', label: 'Order value', format: 'currency', align: 'right' },
    ]
    summary = [
      { key: 'records', label: 'Orders', value: inRange.length, format: 'number' },
      {
        key: 'delivered',
        label: 'Delivered',
        value: inRange.filter((order) => order.status === 'delivered').length,
        format: 'number',
      },
      {
        key: 'cancelled',
        label: 'Cancelled / rejected',
        value: inRange.filter((order) => ['cancelled', 'rejected'].includes(order.status)).length,
        format: 'number',
      },
      {
        key: 'revenue',
        label: 'Revenue',
        value: billable.reduce((sum, order) => sum + order.total, 0),
        format: 'currency',
      },
    ]
  } else if (type === 'best-sellers') {
    const dishes = new Map()
    for (const order of billable) {
      for (const line of order.items) {
        const entry = dishes.get(line.menuItemId) ?? {
          dish: line.name,
          category:
            ctx.db.menu.find((item) => item.id === line.menuItemId)?.category ?? 'Removed',
          orders: new Set(),
          qty: 0,
          revenue: 0,
        }
        entry.orders.add(order.id)
        entry.qty += line.qty
        entry.revenue += line.qty * line.price
        dishes.set(line.menuItemId, entry)
      }
    }
    rows = [...dishes.values()]
      .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
      .map((entry) => ({
        dish: entry.dish,
        category: entry.category,
        orders: entry.orders.size,
        qty: entry.qty,
        revenue: entry.revenue,
      }))
    columns = [
      { key: 'dish', label: 'Dish' },
      { key: 'category', label: 'Category' },
      { key: 'orders', label: 'Orders', format: 'number', align: 'right' },
      { key: 'qty', label: 'Qty sold', format: 'number', align: 'right' },
      { key: 'revenue', label: 'Revenue', format: 'currency', align: 'right' },
    ]
    summary = [
      { key: 'dishes', label: 'Dishes sold', value: rows.length, format: 'number' },
      {
        key: 'items',
        label: 'Items sold',
        value: rows.reduce((sum, row) => sum + row.qty, 0),
        format: 'number',
      },
      {
        key: 'revenue',
        label: 'Food revenue',
        value: rows.reduce((sum, row) => sum + row.revenue, 0),
        format: 'currency',
      },
    ]
  } else {
    rows = [...inRange]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((order) => ({
        orderNumber: order.orderNumber,
        placedAt: order.createdAt,
        customer:
          ctx.db.users.find((user) => user.id === order.userId)?.name ?? 'Deleted account',
        status: order.status,
        items: order.items.reduce((sum, line) => sum + line.qty, 0),
        total: order.total,
      }))
    columns = [
      { key: 'orderNumber', label: 'Order', format: 'mono' },
      { key: 'placedAt', label: 'Placed', format: 'datetime' },
      { key: 'customer', label: 'Customer' },
      { key: 'status', label: 'Status', format: 'status' },
      { key: 'items', label: 'Items', format: 'number', align: 'right' },
      { key: 'total', label: 'Total', format: 'currency', align: 'right' },
    ]
    summary = [
      { key: 'records', label: 'Records', value: inRange.length, format: 'number' },
      {
        key: 'delivered',
        label: 'Delivered',
        value: inRange.filter((order) => order.status === 'delivered').length,
        format: 'number',
      },
      {
        key: 'cancelled',
        label: 'Cancelled / rejected',
        value: inRange.filter((order) => ['cancelled', 'rejected'].includes(order.status)).length,
        format: 'number',
      },
      {
        key: 'revenue',
        label: 'Revenue',
        value: billable.reduce((sum, order) => sum + order.total, 0),
        format: 'currency',
      },
    ]
  }

  return {
    data: {
      report: {
        type,
        range,
        rangeLabel,
        label,
        from: from.toISOString(),
        to: to.toISOString(),
        generatedAt,
        columns,
        rows,
        summary,
      },
    },
  }
}

function stats(ctx) {
  authUser(ctx, 'admin')
  const now = new Date()
  const todayOrders = ctx.db.orders.filter((order) => isSameDay(order.createdAt, now))
  const billable = ctx.db.orders.filter((order) => !['cancelled', 'rejected'].includes(order.status))

  const topDishes = Object.values(
    billable.reduce((acc, order) => {
      for (const line of order.items) {
        if (!acc[line.menuItemId]) {
          acc[line.menuItemId] = { name: line.name, qty: 0, revenue: 0 }
        }
        acc[line.menuItemId].qty += line.qty
        acc[line.menuItemId].revenue += line.qty * line.price
      }
      return acc
    }, {}),
  )
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 4)

  const recentOrders = [...ctx.db.orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6)
    .map((order) => decorateOrder(order, ctx.db))

  return {
    data: {
      ordersToday: todayOrders.length,
      revenueToday: todayOrders
        .filter((order) => !['cancelled', 'rejected'].includes(order.status))
        .reduce((sum, order) => sum + order.total, 0),
      activeOrders: ctx.db.orders.filter((order) => ACTIVE_STATUSES.includes(order.status)).length,
      pendingOrders: ctx.db.orders.filter((order) => order.status === 'pending').length,
      totalOrders: ctx.db.orders.length,
      totalRevenue: billable.reduce((sum, order) => sum + order.total, 0),
      menuCount: ctx.db.menu.length,
      availableCount: ctx.db.menu.filter((item) => item.available).length,
      categoryCount: ctx.db.categories.length,
      customerCount: ctx.db.users.filter((user) => user.role === 'customer').length,
      lowStock: ctx.db.menu
        .filter((item) => item.stock <= 5)
        .sort((a, b) => a.stock - b.stock),
      topDishes,
      recentOrders,
    },
  }
}

export const routes = [
  { method: 'POST', pattern: /^\/auth\/login$/, handler: login },
  { method: 'POST', pattern: /^\/auth\/register$/, handler: register },
  { method: 'GET', pattern: /^\/auth\/me$/, handler: me },
  { method: 'PATCH', pattern: /^\/users\/me$/, handler: updateMe },
  { method: 'GET', pattern: /^\/users$/, handler: listUsers },
  { method: 'GET', pattern: /^\/users\/([^/]+)$/, handler: getUser },

  { method: 'GET', pattern: /^\/categories$/, handler: listCategories },
  { method: 'POST', pattern: /^\/categories$/, handler: createCategory },
  { method: 'PATCH', pattern: /^\/categories\/([^/]+)$/, handler: updateCategory },
  { method: 'DELETE', pattern: /^\/categories\/([^/]+)$/, handler: deleteCategory },

  { method: 'GET', pattern: /^\/menu$/, handler: listMenu },
  { method: 'GET', pattern: /^\/menu\/([^/]+)$/, handler: getMenuItem },
  { method: 'POST', pattern: /^\/menu$/, handler: createMenuItem },
  { method: 'PATCH', pattern: /^\/menu\/([^/]+)$/, handler: updateMenuItem },
  { method: 'DELETE', pattern: /^\/menu\/([^/]+)$/, handler: deleteMenuItem },

  { method: 'GET', pattern: /^\/orders$/, handler: listOrders },
  { method: 'POST', pattern: /^\/orders$/, handler: createOrder },
  { method: 'GET', pattern: /^\/orders\/([^/]+)$/, handler: getOrder },
  { method: 'PATCH', pattern: /^\/orders\/([^/]+)\/cancel$/, handler: cancelOrder },
  { method: 'PATCH', pattern: /^\/orders\/([^/]+)\/status$/, handler: updateOrderStatus },
  { method: 'POST', pattern: /^\/orders\/([^/]+)\/review$/, handler: submitReview },

  { method: 'GET', pattern: /^\/admin\/stats$/, handler: stats },
  { method: 'GET', pattern: /^\/admin\/reports$/, handler: adminReports },
]
