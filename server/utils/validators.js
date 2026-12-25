// Shared validation rules for the backend.
// Each "rule" says which characters a field may contain.

export const rules = {
  personName: { pattern: /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u, hint: 'letters and spaces' },
  company: { pattern: /^[\p{L}\p{M}\p{N} .&-]+$/u, hint: 'letters, numbers, spaces and . & -' },
  role: { pattern: /^[\p{L}\p{M}\p{N} .+#\/-]+$/u, hint: 'letters, numbers, spaces and . + # / -' },
  location: { pattern: /^[\p{L}\p{M} ,\/-]+$/u, hint: 'letters, spaces and , - /' },
  roleList: { pattern: /^[\p{L}\p{M}\p{N} .+#\/,-]+$/u, hint: 'letters, numbers, spaces and . + # / , -' },
  title: { pattern: /^[\p{L}\p{M}\p{N} .,'()-]+$/u, hint: "letters, numbers, spaces and . , ' ( ) -" },
}

// Returns an error message, or '' when the value is fine
export function textError(value, { label, rule, required = false, min = 2, max = 80 }) {
  const text = typeof value === 'string' ? value.trim() : ''

  if (!text) return required ? `${label} is required.` : ''
  if (text.length < min) return `${label} must be at least ${min} characters.`
  if (text.length > max) return `${label} must be ${max} characters or fewer.`
  if (!rule.pattern.test(text)) return `${label} can contain only ${rule.hint}.`
  if (!/\p{L}/u.test(text)) return `${label} must include at least one letter.`
  return ''
}

function isRealDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// The day (YYYY-MM-DD) that is `offset` days from now.
// We allow 1 day of slack because the server and the user can be in different time zones.
function dayFromNow(offset) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10)
}

export function appliedDateError(value) {
  if (!isRealDate(value)) return 'Enter a valid applied date.'
  if (value > dayFromNow(1)) return 'Applied date cannot be in the future.'
  if (value < dayFromNow(-366)) return 'Applied date cannot be more than a year ago.'
  return ''
}

export function upcomingDateError(value, label) {
  if (!isRealDate(value)) return `Enter a valid ${label}.`
  if (value < dayFromNow(-1)) return `The ${label} cannot be in the past.`
  if (value > dayFromNow(366)) return `The ${label} must be within the next year.`
  return ''
}

export function timeError(value) {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return 'Enter a valid interview time.'
  }
  return ''
}

export function salaryError(value) {
  if (!value) return ''
  if (!/^\d+$/.test(value)) return 'Salary can contain only numbers.'
  if (value.length > 9) return 'Salary is too large.'
  return ''
}

export function urlError(value, label) {
  if (!value) return ''
  const message = `Enter a valid ${label} starting with http:// or https://.`
  if (value.length > 500) return `The ${label} is too long.`

  let url
  try {
    url = new URL(value)
  } catch {
    return message
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return message
  return ''
}

export function passwordError(value) {
  if (typeof value !== 'string' || !value) return 'Password is required.'
  if (value.length < 8 || Buffer.byteLength(value, 'utf8') > 72) {
    return 'Password must be 8 to 72 characters.'
  }
  if (/\s/.test(value)) return 'Password cannot contain spaces.'
  if (!/[a-z]/.test(value)) return 'Password must include a lowercase letter.'
  if (!/[A-Z]/.test(value)) return 'Password must include an uppercase letter.'
  if (!/\d/.test(value)) return 'Password must include a number.'
  if (!/[^A-Za-z0-9]/.test(value)) return 'Password must include a symbol, for example ! @ # $ %.'
  if (/password|qwerty|12345|admin/i.test(value)) {
    return 'This password is too easy to guess. Choose another one.'
  }
  return ''
}
