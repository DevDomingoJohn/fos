import { PAYMENT_METHODS } from './constants.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^(?:\+63|0)9\d{9}$/

export function isEmail(value = '') {
  return EMAIL_RE.test(value.trim())
}

export function normalizePhone(value = '') {
  return value.replace(/[\s()-]/g, '')
}

export function isPhone(value = '') {
  return PHONE_RE.test(normalizePhone(value))
}

export function isHttpUrl(value = '') {
  return /^https?:\/\/\S+$/i.test(value.trim())
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}

export function validateLogin(values) {
  const errors = {}
  if (!values.email?.trim()) errors.email = 'Enter the email on your account.'
  else if (!isEmail(values.email)) errors.email = 'That email address looks incomplete.'
  if (!values.password) errors.password = 'Enter your password.'
  return errors
}

export function validateRegister(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Tell us your name.'
  else if (values.name.trim().length < 2) errors.name = 'Use at least 2 characters.'

  if (!values.email?.trim()) errors.email = 'Enter your email address.'
  else if (!isEmail(values.email)) errors.email = 'Enter a valid email, like you@example.com.'

  if (!values.phone?.trim()) errors.phone = 'Enter a mobile number for the rider.'
  else if (!isPhone(values.phone))
    errors.phone = 'Use a PH mobile number, like 0917 123 4567.'

  if (!values.address?.trim()) errors.address = 'Enter your delivery address.'
  else if (values.address.trim().length < 10)
    errors.address = 'Add more detail — street, barangay, city.'

  if (!values.password) errors.password = 'Create a password.'
  else if (values.password.length < 8) errors.password = 'Use at least 8 characters.'

  if (!values.confirm) errors.confirm = 'Confirm your password.'
  else if (values.confirm !== values.password) errors.confirm = 'Passwords do not match.'

  return errors
}

export function validateProfile(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Name cannot be empty.'
  else if (values.name.trim().length < 2) errors.name = 'Use at least 2 characters.'

  if (!values.phone?.trim()) errors.phone = 'Enter a mobile number.'
  else if (!isPhone(values.phone))
    errors.phone = 'Use a PH mobile number, like 0917 123 4567.'

  if (!values.address?.trim()) errors.address = 'Enter your delivery address.'
  else if (values.address.trim().length < 10)
    errors.address = 'Add more detail — street, barangay, city.'

  if (values.password) {
    if (values.password.length < 8) errors.password = 'Use at least 8 characters.'
    if (values.confirm !== values.password) errors.confirm = 'Passwords do not match.'
  }

  return errors
}

export function validateCheckout(values) {
  const errors = {}
  if (!values.address?.trim()) errors.address = 'Where should we deliver?'
  else if (values.address.trim().length < 10)
    errors.address = 'Add more detail — house number, street, barangay.'

  if (!values.contact?.trim()) errors.contact = 'Enter the rider’s contact number.'
  else if (!isPhone(values.contact))
    errors.contact = 'Use a PH mobile number, like 0917 123 4567.'

  if (!values.paymentMethod) errors.paymentMethod = 'Choose a payment method.'
  else if (!PAYMENT_METHODS.some((method) => method.id === values.paymentMethod))
    errors.paymentMethod = 'Choose a valid payment method.'

  if (values.notes && values.notes.length > 200)
    errors.notes = 'Keep notes under 200 characters.'

  return errors
}

export function validateMenuItem(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Dish name is required.'
  else if (values.name.trim().length < 2) errors.name = 'Use at least 2 characters.'

  if (!values.category) errors.category = 'Pick a category.'

  const price = Number(values.price)
  if (values.price === '' || Number.isNaN(price)) errors.price = 'Enter a price.'
  else if (price <= 0) errors.price = 'Price must be greater than zero.'

  const stock = Number(values.stock)
  if (values.stock === '' || Number.isNaN(stock)) errors.stock = 'Enter stock count.'
  else if (!Number.isInteger(stock) || stock < 0)
    errors.stock = 'Stock must be a whole number, 0 or more.'

  const prep = Number(values.prepMinutes)
  if (values.prepMinutes === '' || Number.isNaN(prep)) errors.prepMinutes = 'Enter prep time.'
  else if (!Number.isInteger(prep) || prep < 1 || prep > 180)
    errors.prepMinutes = 'Prep time must be 1–180 minutes.'

  if (!values.description?.trim()) {
    errors.description = 'Add a short description.'
  } else if (values.description.trim().length < 10) {
    errors.description = 'Use at least 10 characters.'
  }

  if (values.image && !isHttpUrl(values.image))
    errors.image = 'Use a full image URL starting with http(s)://'

  return errors
}

export function validateCategory(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Category name is required.'
  else if (values.name.trim().length < 2) errors.name = 'Use at least 2 characters.'
  else if (values.name.trim().length > 40) errors.name = 'Keep the name under 40 characters.'

  if (!values.description?.trim()) errors.description = 'Add a short description.'
  else if (values.description.trim().length < 10)
    errors.description = 'Use at least 10 characters.'
  else if (values.description.trim().length > 180)
    errors.description = 'Keep the description under 180 characters.'

  return errors
}

export function validateReview(values) {
  const errors = {}
  if (!values.rating) errors.rating = 'Pick a star rating.'
  if (values.comment && values.comment.length > 300)
    errors.comment = 'Keep your review under 300 characters.'
  return errors
}
