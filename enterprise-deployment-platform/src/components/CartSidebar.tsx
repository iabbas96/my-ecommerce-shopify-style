'use client'
import { useState } from 'react'
import { useCart } from '@/lib/contexts/CartContext'
import { useAuth } from '@/lib/contexts/AuthContext'
import { getProductImage } from '@/lib/images'
import { useRouter } from 'next/navigation'
import { ShoppingBag, X, Minus, Plus, Trash2, Loader2, ShieldCheck,AlertCircle, CheckCircle2,ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { trackConversion } from '@/lib/monitoring'



export function CartButton() {
  const { count } = useCart()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative w-10 h-10 rounded-full flex items-center justify-center
          bg-sunken border border-border hover:bg-border/50 
          transition-all duration-200 active:scale-95 group shadow-sm"
      >
        <ShoppingBag className="h-5 w-5 text-muted group-hover:text-brand transition-colors" strokeWidth={2} />
        
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full
            bg-brand text-white text-[10px] font-bold flex items-center justify-center 
            shadow-sm animate-in zoom-in duration-300">
            {count}
          </span>
        )}
      </button>
      <CartSidebar open={open} onClose={() => setOpen(false)} />
    </>
  )

}

function CartSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleCheckout = async () => {
    if (!user) {
      router.push('/login')
      return
    }

    setChecking(true)
    setError('')

    try {
      // Create one order per item or combine into one
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          items: items.map(item => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Checkout failed')
        setChecking(false)
        return
      }

      setSuccess(true)
      //the tracking conversion
      trackConversion('checkout_complete', {
        total,
        itemCount: items.length,
        items: items.map(i => ({ id: i.id, name: i.name, quantity: i.quantity })),
      })
      
      clearCart()
      setTimeout(() => {
        setSuccess(false)
        onClose()
        router.push('/store?order=success')
      }, 2000)
    } catch {
      setError('Network error. Please try again.')
    }

    setChecking(false)
  }

  return (
    <>
      {/* the Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity animate-in fade-in duration-300"
          onClick={onClose}
        />
      )}

      {/* The Shopping Cart Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md z-50
        bg-page shadow-2xl border-l border-border
        transform transition-transform duration-300 ease-in-out flex flex-col
        ${open ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* The Shopping Header ── */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-brand" strokeWidth={2.5} />
            <h2 className="font-display text-xl font-bold text-main">
              Your Cart {items.length > 0 && (
                <span className="text-sm font-medium text-muted ml-1">
                  ({items.length} {items.length === 1 ? 'item' : 'items'})
                </span>
              )}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[10px] uppercase font-bold tracking-wider text-red-500 hover:text-red-600 transition-colors"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center
                hover:bg-sunken transition-all text-muted hover:text-main active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/*The Success State */}
        {success && (
          <div className="flex-1 flex items-center justify-center bg-page">
            <div className="text-center p-10 animate-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-10 w-10 text-emerald-500" strokeWidth={2} />
              </div>
              <h3 className="font-display text-2xl font-bold text-main mb-2">
                Order Placed!
              </h3>
              <p className="text-muted text-sm max-w-60 mx-auto">
                Thank you for your purchase. Your order has been successfully confirmed.
              </p>
              <button 
                onClick={onClose}
                className="mt-8 px-8 py-3 bg-brand text-white rounded-xl font-bold text-sm hover:bg-brand-hover transition-all"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}


        {!success && items.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            {/* Soft Icon Circle */}
            <div className="w-20 h-20 bg-sunken rounded-full flex items-center justify-center mx-auto mb-6 border border-border/50">
              <ShoppingBag className="h-10 w-10 text-muted/40" strokeWidth={1.5} />
            </div>

            <h3 className="font-display text-xl font-bold text-main mb-2">
              {"Your cart is empty"}
            </h3>
            <p className="text-muted text-sm max-w-60 mx-auto mb-8">
              {"Looks like you haven't added anything to your cart yet. Start exploring our collections!"}
            </p>

            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 px-8 py-3 bg-brand text-white rounded-xl
                font-bold text-sm hover:bg-brand-hover transition-all shadow-sm active:scale-95 group"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        )}


        {/* ── Cart Items List ── */}
        {!success && items.length > 0 && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {items.map((item) => (
              <div 
                key={item.id}
                className="flex gap-4 p-3 rounded-xl bg-surface border border-border group transition-all hover:shadow-sm"
              >
                {/* Item Image */}
                <div className="relative h-20 w-20 rounded-lg bg-sunken overflow-hidden border border-border/50 shrink-0">
                  <Image
                    src={getProductImage(item)}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </div>

                {/* Item Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <h4 className="text-sm font-bold text-main truncate group-hover:text-brand transition-colors">
                      {item.name}
                    </h4>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-muted mt-0.5">
                      {item.category}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-brand mt-1">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                  {/*the control  button for adding the Quantity and  Removing it where necessary */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-muted hover:text-red-500 transition-colors rounded-md hover:bg-red-50 dark:hover:bg-red-950/30"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <div className="flex items-center bg-sunken border border-border rounded-lg overflow-hidden shadow-sm">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-border/50 transition-colors text-main"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-main">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, Math.min(item.quantity + 1, item.stock))}
                        className="w-8 h-8 flex items-center justify-center hover:bg-border/50 transition-colors text-main"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        {/* ── Footer ── */}
        {!success && items.length > 0 && (
          <div className="p-6 border-t border-border bg-page space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-xs font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-subtle">
                <span>Subtotal</span>
                <span className="text-main font-medium">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-subtle">
                <span>Shipping</span>
                <span className="text-emerald-500 font-bold uppercase text-[10px] tracking-wider">Free</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-border/50 text-main">
                <span className="font-bold">Total</span>
                <span className="text-brand text-xl font-display font-bold">${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckout} 
              disabled={checking} 
              className="w-full py-4 bg-brand text-white rounded-xl font-bold text-sm hover:bg-brand-hover transition-all shadow-sm active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {checking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Checkout • ${total.toFixed(2)}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
