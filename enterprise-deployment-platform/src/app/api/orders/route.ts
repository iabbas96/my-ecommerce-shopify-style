import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { detectFraud, auditLog} from '@/lib/security'

const OrderSchema = z.object({
  userId: z.string().min(1),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive(),
  }))
})

//The GET for all orders
export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch{
    return NextResponse.json({ _error: 'Failed to fetch orders' }, { status: 500 })
  }
}

// The POST for create order
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validated = OrderSchema.parse(body)

    // To Get products first
    const products = await prisma.product.findMany({
      where: { id: { in: validated.items.map(i => i.productId) } }
    })

    //To Calculate total
    const total = validated.items.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId)
      return sum + (product?.price || 0) * item.quantity
    }, 0)

    // For Fraud detection, now total is available
    const fraud = detectFraud({
      total,
      itemCount: validated.items.length,
      userId: validated.userId,
    })

    if (fraud.suspicious) {
      auditLog('SUSPICIOUS_ORDER', validated.userId, 'orders', { reason: fraud.reason })
      return NextResponse.json(
        { error: 'Order flagged for review', reason: fraud.reason },
        { status: 422 }
      )
    }

    // The Audit log
    auditLog('ORDER_CREATED', validated.userId, 'orders', { total })

    const order = await prisma.order.create({
      data: {
        userId: validated.userId,
        total,
        items: {
          create: validated.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: products.find(p => p.id === item.productId)?.price || 0,
          }))
        }
      },
      include: {
        items: { include: { product: true } },
        user: { select: { id: true, email: true, name: true } },
      }
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Order creation error:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ errors: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create order', details: String(error) }, { status: 500 })
  }
}