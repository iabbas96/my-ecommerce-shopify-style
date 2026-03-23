'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const ProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive('Price must be positive'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  category: z.string().min(1, 'Category is required'),
  imageUrl: z.string().optional().nullable(),
})

export async function createProduct(formData: FormData) {
  try {
    const data = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: formData.get('price'),
      stock: formData.get('stock'),
      category: formData.get('category'),
      imageUrl: formData.get('imageUrl'),
    }

    const validated = ProductSchema.parse(data)
    await prisma.product.create({ data: validated })
    revalidatePath('/dashboard')
    return { success: true }
  } 
//   catch (error) {
//     if (error instanceof z.ZodError) {
//       return { error: error.issues.map(e => e.message).join(', ') }
//     }
//     console.error('Create product error:', error)
//     return { error: 'Failed to create product' }
//   }

    catch (error) {
        console.error('Create product error:', JSON.stringify(error, null, 2))
        return { error: String(error) }
    }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    const data = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: formData.get('price'),
      stock: formData.get('stock'),
      category: formData.get('category'),
    }

    const validated = ProductSchema.parse(data)
    await prisma.product.update({ where: { id }, data: validated })
    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.issues.map((e) => e.message).join(', ') }
    }
    return { error: 'Failed to update product' }
  }
}

export async function deleteProduct(id: string) {
  try {
    await prisma.product.delete({ where: { id } })
    revalidatePath('/dashboard')
    return { success: true }
  } catch {
    return { error: 'Failed to delete product' }
  }
}