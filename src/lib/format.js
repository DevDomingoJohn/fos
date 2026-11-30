const peso = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
})

const dateShort = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const dateLong = new Intl.DateTimeFormat('en-PH', {
  weekday: 'short',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const timeShort = new Intl.DateTimeFormat('en-PH', {
  hour: 'numeric',
  minute: '2-digit',
})

export function formatCurrency(value) {
  return peso.format(Number(value) || 0)
}

export function formatDate(value) {
  if (!value) return '—'
  return dateShort.format(new Date(value))
}

export function formatLongDate(value) {
  if (!value) return '—'
  return dateLong.format(new Date(value))
}

export function formatTime(value) {
  if (!value) return '—'
  return timeShort.format(new Date(value))
}

export function formatDateTime(value) {
  if (!value) return '—'
  return `${dateShort.format(new Date(value))} · ${timeShort.format(new Date(value))}`
}

export function formatRelativeDay(value) {
  if (!value) return '—'
  const date = new Date(value)
  const today = new Date()
  const diff = Math.floor(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()) -
      new Date(date.getFullYear(), date.getMonth(), date.getDate())) /
      86400000,
  )
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return formatDate(value)
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}
