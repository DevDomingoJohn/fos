import { isAxiosError } from 'axios'

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'The kitchen took too long to respond. Please try again.'
    }
    if (!error.response) {
      return 'We could not reach the kitchen server. Check your connection and try again.'
    }
    return error.response.data?.message || fallback
  }
  return error.message || fallback
}

export function getFieldErrors(error) {
  if (!isAxiosError(error)) return {}
  const errors = error.response?.data?.errors
  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) return {}
  return errors
}
