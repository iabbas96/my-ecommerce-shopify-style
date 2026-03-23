import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const metric = await req.json()
    
    //Log the metric in production you'd send to a service like DataDog
    console.log('[Web Vitals]', JSON.stringify({
      ...metric,
      timestamp: new Date().toISOString(),
      userAgent: req.headers.get('user-agent'),
    }))

    return NextResponse.json({ success: true })
  } catch{
    return NextResponse.json({ _error: 'Failed to record metric' }, { status: 500 })
  }
}