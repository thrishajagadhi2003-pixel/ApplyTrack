// Password rules. The backend checks the same rules.
export const passwordRules = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (p) => p.length >= 8 && new TextEncoder().encode(p).length <= 72,
  },
  { id: 'lower', label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { id: 'upper', label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'number', label: 'One number (0-9)', test: (p) => /\d/.test(p) },
  { id: 'symbol', label: 'One symbol, for example ! @ # $ %', test: (p) => /[^A-Za-z0-9\s]/.test(p) },
  { id: 'space', label: 'No spaces', test: (p) => !/\s/.test(p) },
  {
    id: 'common',
    label: 'Not an easy word like "password" or "12345"',
    test: (p) => !/password|qwerty|12345|admin/i.test(p),
  },
]

export function isStrongPassword(password) {
  return passwordRules.every((rule) => rule.test(password))
}

// Letters (any language) and single spaces only
export function isValidPersonName(name) {
  return /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u.test(name.trim())
}