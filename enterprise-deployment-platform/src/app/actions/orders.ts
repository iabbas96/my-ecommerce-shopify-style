'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const OrderSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  productId: z.string().min(1, 'Product is required'),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
})

export async function createOrder(formData: FormData) {
  try {
    const data = {
      userId: formData.get('userId'),
      productId: formData.get('productId'),
      quantity: formData.get('quantity'),
    }

    const validated = OrderSchema.parse(data)

    const product = await prisma.product.findUnique({
      where: { id: validated.productId }
    })

    if (!product) return { error: 'Product not found' }
    if (product.stock < validated.quantity) return { error: 'Insufficient stock' }

    const total = product.price * validated.quantity

    await prisma.order.create({
      data: {
        userId: validated.userId,
        total,
        items: {
          create: [{
            productId: validated.productId,
            quantity: validated.quantity,
            price: product.price,
          }]
        }
      }
    })

    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.issues.map((e) => e.message).join(', ') }
    }
    return { error: 'Failed to create order' }
  }
}

export async function updateOrderStatus(id: string, status: string) {
  try {
    await prisma.order.update({
      where: { id },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: { status: status as any }
    })
    revalidatePath('/dashboard')
    return { success: true }
  } catch {
    return { error: 'Failed to update order status' }
  }
}