// lib/validation.js

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function parsePositiveInt(value) {
  const num = Number(value)
  if (!Number.isInteger(num) || num <= 0) return null
  return num
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254 && EMAIL_REGEX.test(email.trim())
}

export function sanitizeString(value, maxLength = 500) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

export function sanitizeUrl(value, maxLength = 500) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim().slice(0, maxLength)
  if (!trimmed || trimmed === '#') return trimmed
  if (trimmed.startsWith('/')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed
    }
  } catch {
    return ''
  }
  return ''
}

export function sanitizeStringArray(arr, maxItems = 20, maxItemLength = 100) {
  if (!Array.isArray(arr)) return []
  return arr
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems)
}

// Simple in-memory rate limiter (per server instance)
const rateLimitStore = new Map()

export function checkRateLimit(key, maxRequests = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now()
  const entry = rateLimitStore.get(key)

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: maxRequests - 1 }
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, retryAfterMs: entry.resetAt - now }
  }

  entry.count += 1
  return { allowed: true, remaining: maxRequests - entry.count }
}

export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}
