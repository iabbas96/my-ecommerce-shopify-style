import { NextRequest } from 'next/server'

// the Input sanitization to prevents XSS
export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim()
}

// To Validate price and fraud prevention
export function validatePrice(price: number): boolean {
  return (
    typeof price === 'number' &&
    !isNaN(price) &&
    price > 0 &&
    price < 1000000 &&
    Number(price.toFixed(2)) === price
  )
}

//To Mask an email and the customer data protection
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  const masked = local.slice(0, 2) + '*'.repeat(local.length - 2)
  return `${masked}@${domain}`
}

// To Mask sensitive data for the logs
export function maskSensitiveData(data: Record<string, unknown>): Record<string, unknown> {
  const sensitiveKeys = ['password', 'token', 'secret', 'creditCard', 'cvv', 'ssn']
  const masked = { ...data }
  sensitiveKeys.forEach(key => {
    if (masked[key]) masked[key] = '***REDACTED***'
  })
  return masked
}

// The Rate limiting store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

//Create the Rate limiter for fraud prevention
export function rateLimit(
  identifier: string,
  maxRequests = 10,
  windowMs = 60000
): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const record = rateLimitStore.get(identifier)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, { count: 1, resetTime: now + windowMs })
    return { allowed: true, remaining: maxRequests - 1 }
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0 }
  }

  record.count++
  return { allowed: true, remaining: maxRequests - record.count }
}

//To Audit logger compliance
export function auditLog(
  action: string,
  userId: string | null,
  resource: string,
  details?: Record<string, unknown>
) {
  const log = {
    timestamp: new Date().toISOString(),
    action,
    userId: userId || 'anonymous',
    resource,
    details: details ? maskSensitiveData(details) : undefined,
  }
  console.log('[AUDIT]', JSON.stringify(log))
  return log
}

//Checking Fraud detection and  suspicious order patterns
export function detectFraud(orderData: {
  total: number
  itemCount: number
  userId: string
}): { suspicious: boolean; reason?: string } {
  if (orderData.total > 50000) {
    return { suspicious: true, reason: 'Order total exceeds threshold' }
  }
  if (orderData.itemCount > 100) {
    return { suspicious: true, reason: 'Unusually high item count' }
  }
  return { suspicious: false }
}

//To Validate request origin
export function validateOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  const allowedOrigins = [
    'http://localhost:3000',
    'https://enterprise-deployment-platform-three.vercel.app',
    process.env.NEXTAUTH_URL,
  ].filter(Boolean)

  if (!origin) return true // Server-side requests
  return allowedOrigins.includes(origin)
}

//To Check if IP is safe
export function getClientIP(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0] ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}