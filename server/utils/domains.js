const FREE = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'rediffmail.com']

// "https://www.Acme.com/careers" or "hr@acme.com" -> "acme.com"
export function toDomain(value = '') {
  return String(value).trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .split(/[/?#]/)[0]
    .split('@').pop()
    .replace(/^www\./, '')
}

export function compareDomains(official, recruiter) {
  if (!official || !recruiter) return ''
  if (FREE.includes(recruiter)) return 'Recruiter uses a free email. Confirm through the company website.'
  if (recruiter === official || recruiter.endsWith(`.${official}`)) {
    return 'Domains match. This alone does not prove the sender is genuine.'
  }
  return 'Domains do not match. Contact the company through its official website.'
}