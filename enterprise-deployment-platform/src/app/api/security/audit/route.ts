import { NextRequest, NextResponse } from 'next/server'
import { auditLog, rateLimit, getClientIP } from '@/lib/security'

const auditLogs: unknown[] = []

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIP(req)
    const { allowed } = rateLimit(`audit-${ip}`, 50, 60000)

    if (!allowed) {
      return NextResponse.json({ _error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await req.json()
    const log = auditLog(body.action, body.userId, body.resource, body.details)
    auditLogs.push(log)

    return NextResponse.json({ success: true, log })
  } catch{
    return NextResponse.json({ _error: 'Failed to log audit event' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    logs: auditLogs.slice(-100),
    total: auditLogs.length,
  })
}