'use client'
import { useState, useEffect } from 'react'
import { createOrder } from '@/app/actions/orders'
import { useAuth } from '@/lib/contexts/AuthContext'
import {ChevronDown, CheckCircle2, AlertCircle,Minus,Plus,Loader2, ShoppingBag} from 'lucide-react'
import { getProductImage } from '@/lib/images'
import Image from 'next/image'

interface Product {
  id: string
  name: string
  price: number
  stock: number
  category: string
}

export default function OrderForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => setProducts(Array.isArray(data) ? data.filter((p: Product) => p.stock > 0) : []))
  }, [])

  const handleProductChange = (id: string) => {
    const product = products.find(p => p.id === id) || null
    setSelectedProduct(product)
    setQuantity(1)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!user) {
      setError('You must be logged in, in order to place an order')
      return
    }
    setLoading(true)
    setError('')
    setSuccess(false)

    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('userId', user.id)

    const result = await createOrder(formData)

    if (result.error) {
      setError(result.error)
    } else {
      setSuccess(true)
      form.reset()
      setSelectedProduct(null)
      setQuantity(1)
      onSuccess?.()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/*The enterprise error banner */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-500 
          p-4 rounded-xl text-xs font-medium flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* the enterprise success banner */}
      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 
          p-4 rounded-xl text-xs font-medium flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Order placed successfully!</span>
        </div>
      )}

      {/* the enterprise product selector ── */}
      <div>
        <label className="block text-[10px] uppercase tracking-widest font-bold text-subtle mb-2">
          Select Product *
        </label>
        <div className="relative">
          <select
            name="productId"
            required
            onChange={e => handleProductChange(e.target.value)}
            className="w-full border border-border rounded-xl px-4 py-3
              bg-surface text-main text-sm appearance-none
              focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand 
              transition-all cursor-pointer"
          >
            <option value="">Choose a product...</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} — ${product.price.toLocaleString()} ({product.stock} available)
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
        </div>
      </div>


      {/* the selected Product Preview */}
      {selectedProduct && (
        <div className="p-4 rounded-xl bg-sunken border border-border/50 animate-in fade-in slide-in-from-top-2">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              {/* Adding a small thumbnail if available */}
                <div className="relative w-12 h-12 rounded-lg bg-page border border-border overflow-hidden shrink-0 shadow-sm">
                  <Image
                    src={getProductImage(selectedProduct)} 
                    alt={selectedProduct.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="48px"
                    priority
                  />
                </div>
              <div>
                <p className="font-bold text-main text-sm">
                  {selectedProduct.name}
                </p>
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted mt-0.5">
                  {selectedProduct.category}
                </p>
              </div>
            </div>
            <span className="text-brand font-bold font-display">
              ${selectedProduct.price.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* the enterprise quantity selector ── */}
      <div className="space-y-3">
        <label className="block text-[10px] uppercase tracking-widest font-bold text-subtle">
          Quantity *
        </label>
        <div className="flex items-center gap-6">
          <div className="flex items-center bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="w-11 h-11 flex items-center justify-center
                hover:bg-sunken transition-colors text-main border-r border-border"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            
            <input type="hidden" name="quantity" value={quantity} />
            <span className="w-14 text-center font-bold text-main text-base">
              {quantity}
            </span>
            
            <button
              type="button"
              onClick={() => setQuantity(q =>
                Math.min(selectedProduct?.stock || 99, q + 1)
              )}
              className="w-11 h-11 flex items-center justify-center
                hover:bg-sunken transition-colors text-main border-l border-border"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {selectedProduct && (
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Estimated Total</span>
              <span className="text-lg font-bold text-main">
                ${(selectedProduct.price * quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
          )}
        </div>
      </div>


          {/*the enterprise submit button*/}
      <button
        type="submit"
        disabled={loading || !selectedProduct}
        className="w-full bg-brand text-white py-4 rounded-xl font-bold text-sm
          hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed
          transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 group"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Placing order...</span>
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4 transition-transform group-hover:-rotate-12" />
            <span>
              Place Order
              {selectedProduct && ` • $${(selectedProduct.price * quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            </span>
          </>
        )}
      </button>
      
      {/* Optional helper text */}
      <p className="text-[10px] text-center text-muted mt-4 uppercase tracking-widest font-bold">
        Secure Enterprise Platform Transaction
      </p>
    </form>
  )
}
