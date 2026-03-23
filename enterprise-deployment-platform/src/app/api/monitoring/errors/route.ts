import { NextRequest, NextResponse } from 'next/server'

const errors: unknown[] = []

export async function POST(req: NextRequest) {
  try {
    const error = await req.json()
    errors.push({ ...error, timestamp: new Date().toISOString() })
    
    console.error('[Production Error]', JSON.stringify(error))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to record error' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ errors: errors.slice(-50) })
}