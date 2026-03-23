import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    })

    const products = await prisma.product.findMany()

    const users = await prisma.user.findMany({
      select: { id: true, createdAt: true }
    })

    // Revenue stats
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0)
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0

    // Orders by status
    const ordersByStatus = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Top products by revenue
    const productRevenue: Record<string, { name: string; revenue: number; sold: number }> = {}
    orders.forEach(order => {
      order.items.forEach(item => {
        const id = item.productId
        if (!productRevenue[id]) {
          productRevenue[id] = { name: item.product.name, revenue: 0, sold: 0 }
        }
        productRevenue[id].revenue += item.price * item.quantity
        productRevenue[id].sold += item.quantity
      })
    })

    const topProducts = Object.entries(productRevenue)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Revenue by day (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - i)
      return date.toISOString().split('T')[0]
    }).reverse()

    const revenueByDay = last7Days.map(date => {
      const dayOrders = orders.filter(o =>
        o.createdAt.toISOString().split('T')[0] === date
      )
      return {
        date,
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
        orders: dayOrders.length,
      }
    })

    // Inventory stats
    const lowStockProducts = products.filter(p => p.stock < 10 && p.stock > 0)
    const outOfStockProducts = products.filter(p => p.stock === 0)

    return NextResponse.json({
      overview: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders: orders.length,
        totalProducts: products.length,
        totalUsers: users.length,
        avgOrderValue: parseFloat(avgOrderValue.toFixed(2)),
      },
      ordersByStatus,
      topProducts,
      revenueByDay,
      inventory: {
        total: products.length,
        lowStock: lowStockProducts.length,
        outOfStock: outOfStockProducts.length,
        lowStockItems: lowStockProducts.map(p => ({
          id: p.id,
          name: p.name,
          stock: p.stock,
        })),
      },
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics', details: String(error) },
      { status: 500 }
    )
  }
}