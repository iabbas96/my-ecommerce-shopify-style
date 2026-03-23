import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const UpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  stock: z.number().int().min(0).optional(),
  category: z.string().min(1).optional(),
  imageUrl: z.string().optional(),
})

// GET single product
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const product = await prisma.product.findUnique({
      where: { id },
      include: { orderItems: true },
    })
    if (!product) return NextResponse.json({ _error: 'Product not found' }, { status: 404 })
    return NextResponse.json(product)
  } catch{
    return NextResponse.json({ _error: 'Failed to fetch product' }, { status: 500 })
  }
}

// PUT update product
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const validated = UpdateSchema.parse(body)
    const product = await prisma.product.update({
      where: { id },
      data: validated,
    })
    return NextResponse.json(product)
  } catch (_error) {
    if (_error instanceof z.ZodError) {
      return NextResponse.json({ errors: _error.issues }, { status: 400 })
    }
    return NextResponse.json({ _error: 'Failed to update product' }, { status: 500 })
  }
}

// DELETE product
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.product.delete({ where: { id } })
    return NextResponse.json({ message: 'Product deleted' })
  } catch{
    return NextResponse.json({ _error: 'Failed to delete product' }, { status: 500 })
  }
}