import { NextRequest, NextResponse } from 'next/server'

const conversions: unknown[] = []

export async function POST(req: NextRequest) {
  try {
    const conversion = await req.json()
    conversions.push(conversion)
    
    console.log('[Conversion Event]', JSON.stringify(conversion))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to record conversion' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ 
    conversions: conversions.slice(-100),
    total: conversions.length,
  })
}