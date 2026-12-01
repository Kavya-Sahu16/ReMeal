export const categories = [
  { value: 'FRUITS', label: 'Fruits' },
  { value: 'VEGETABLES', label: 'Vegetables' },
  { value: 'DAIRY', label: 'Dairy' },
  { value: 'BAKERY', label: 'Bakery' },
  { value: 'COOKED_MEALS', label: 'Cooked meals' },
  { value: 'PACKAGED_FOOD', label: 'Packaged food' },
  { value: 'OTHER', label: 'Other' },
]

export const categoryLabel = (value) =>
  categories.find((c) => c.value === value)?.label || value

export function formatDateTime(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Turns a failed API call into a message we can show on screen
export function errorMessage(err) {
  const message = err.response?.data?.message
  if (message && typeof message === 'string') return message

  const status = err.response?.status
  if (!status) return 'Cannot reach the server. Is the backend running?'
  if (status === 401)
    return 'The server rejected this request. Please check your details, or log in again if it keeps happening.'
  if (status === 403) return 'You are not allowed to do this.'
  if (status === 404) return 'We could not find that.'
  return `Something went wrong (status ${status}).`
}