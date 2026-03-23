import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        stock: true,
        category: true,
        price: true,
      },
      orderBy: { stock: 'asc' },
    })

    const lowStock = products.filter(p => p.stock < 10)
    const outOfStock = products.filter(p => p.stock === 0)

    return NextResponse.json({
      products,
      summary: {
        total: products.length,
        lowStock: lowStock.length,
        outOfStock: outOfStock.length,
      }
    })
  } catch{
    return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 })
  }
}