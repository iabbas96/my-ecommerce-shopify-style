import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const WebhookSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  timestamp: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
})

export async function POST(req: NextRequest) {
  try {
    // Verify webhook signature (in production use a real secret)
    const webhookSecret = req.headers.get('x-webhook-secret')
    if (webhookSecret !== process.env.WEBHOOK_SECRET && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validated = WebhookSchema.parse(body)

    // Find and update order
    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Update order status
    const updated = await prisma.order.update({
      where: { id: validated.orderId },
      data: { status: validated.status },
      include: {
        user: { select: { email: true, name: true } },
        items: { include: { product: true } },
      },
    })

    // Log the webhook event
    console.log(JSON.stringify({
      event: 'ORDER_STATUS_UPDATED',
      orderId: validated.orderId,
      oldStatus: order.status,
      newStatus: validated.status,
      timestamp: new Date().toISOString(),
    }))

    return NextResponse.json({
      success: true,
      order: {
        id: updated.id,
        status: updated.status,
        customer: updated.user.email,
        total: updated.total,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ errors: error.issues }, { status: 400 })
    }
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

// GET — webhook health check
export async function GET() {
  return NextResponse.json({
    status: 'active',
    endpoint: '/api/webhooks/orders',
    events: ['ORDER_STATUS_UPDATED'],
    timestamp: new Date().toISOString(),
  })
}