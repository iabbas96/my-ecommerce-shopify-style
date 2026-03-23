'use client'
import Image from 'next/image'
import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'

interface Product {
  id: string
  name: string
  price: number
  stock: number
  category: string
  imageUrl?: string | null
}

const categoryImages: Record<string, string> = {
  electronics: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop',
  clothing: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=300&fit=crop',
  food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop',
  books: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=300&fit=crop',
  sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=300&fit=crop',
  beauty: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop',
  furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop',
  toys: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400&h=300&fit=crop',
  default: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop',
}

function getProductImage(product: Product): string {
  if (product.imageUrl) return product.imageUrl
  const category = product.category.toLowerCase()
  return categoryImages[category] || categoryImages.default
}

export function ProductCard({ product }: { product: Product }) {
  const [imgError, setImgError] = useState(false)
  const imageUrl = imgError ? categoryImages.default : getProductImage(product)

  // Professional stock badge logic using your emerald/amber system
  const stockStatus =
    product.stock === 0 ? { label: 'Sold Out', color: 'bg-red-500/10 text-red-500' } :
    product.stock < 10 ? { label: 'Low Stock', color: 'bg-amber-500/10 text-amber-500' } :
    { label: 'In Stock', color: 'bg-emerald-500/10 text-emerald-500' }

  return (
    <div className="card-shopify overflow-hidden group cursor-pointer animate-in fade-in duration-500">
      {/* The enterprise product image ection */}
      <div className="relative aspect-4/3 bg-sunken overflow-hidden">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          onError={() => setImgError(true)}
        />
        
        {/*The enetrprise category badge */}
        <div className="absolute top-3 left-3">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full
            bg-black/50 text-white backdrop-blur-md border border-white/10">
            {product.category}
          </span>
        </div>

        {/* Stock status badge */}
        <div className="absolute top-3 right-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-current/10 ${stockStatus.color}`}>
            {stockStatus.label}
          </span>
        </div>

        {/* Hover Quick Action Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
             <div className="bg-page p-3 rounded-full shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform">
                <ShoppingBag className="h-5 w-5 text-brand" strokeWidth={2.5} />
             </div>
        </div>
      </div>

      {/* Product Info Section */}
      <div className="p-4">
        <h3 className="font-bold text-main mb-1 truncate transition-colors group-hover:text-brand">
          {product.name}
        </h3>
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-muted tracking-widest">Price</span>
            <span className="text-lg font-display font-bold text-brand">
              ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-muted tracking-widest">Stock</span>
            <p className="text-xs font-semibold text-subtle">
              {product.stock} <span className="text-[10px] font-normal">units</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
