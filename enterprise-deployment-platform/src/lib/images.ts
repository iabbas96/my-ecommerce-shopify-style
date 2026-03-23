// Smart product image mapping for e-commerce
const imageMap: Record<string, string[]> = {
  electronics: [
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&h=450&fit=crop',
  ],
  gadgets: [
    'https://images.unsplash.com/photo-1546054454-aa26e2b734c7?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1601944177325-f8867652837f?w=600&h=450&fit=crop',
  ],
  phones: [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=450&fit=crop',
  ],
  laptops: [
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&h=450&fit=crop',
  ],
  clothing: [
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=450&fit=crop',
  ],
  shoes: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600&h=450&fit=crop',
  ],
  food: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=450&fit=crop',
  ],
  furniture: [
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&h=450&fit=crop',
  ],
  books: [
    'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&h=450&fit=crop',
  ],
  sports: [
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=450&fit=crop',
  ],
  beauty: [
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=450&fit=crop',
  ],
  default: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&h=450&fit=crop',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=450&fit=crop',
  ],
}

export function getProductImage(product: { id: string; name: string; category: string; imageUrl?: string | null }): string {
  if (product.imageUrl) return product.imageUrl

  const category = product.category.toLowerCase()

  // Find matching category
  const matchedKey = Object.keys(imageMap).find(key =>
    category.includes(key) || product.name.toLowerCase().includes(key)
  )

  const images = imageMap[matchedKey || 'default']

  // Use product id to consistently pick same image for same product
  const index = product.id.charCodeAt(product.id.length - 1) % images.length
  return images[index]
}