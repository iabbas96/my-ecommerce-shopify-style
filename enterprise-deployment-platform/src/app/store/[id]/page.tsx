'use client'
import { useState} from 'react'
import { useParams} from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { ThemeToggle } from '@/components/ThemeToggle'
import { getProductImage } from '@/lib/images'
import { useCart } from '@/lib/contexts/CartContext'
import { CartButton } from '@/components/CartSidebar'
import { useProduct } from '@/lib/hooks/useStore'
import { Truck, RefreshCcw, ShieldCheck, CheckCircle2,Plus,Minus,ChevronRight,Store, Loader2, PackageSearch,LogIn, ArrowLeft,ShoppingBag,LayoutDashboard } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'



export default function ProductDetailPage() {
  const { addItem } = useCart()
  const { id } = useParams()
  const { user } = useAuth()
  const [quantity, setQuantity] = useState(1)
  const [imgError, setImgError] = useState(false)
  const [added, setAdded] = useState(false)
  const { product, isLoading: loading } = useProduct(id as string)


const handleAddToCart = () => {
  if (!product) return
  addItem({
    id: product.id,
    name: product.name,
    price: product.price,
    quantity: quantity,
    stock: product.stock,
    category: product.category,
    imageUrl: product.imageUrl,
  })
  setAdded(true)
  setTimeout(() => setAdded(false), 2000)
}

  //coding the loading state
  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface">
      <Loader2 className="w-10 h-10 text-brand animate-spin" strokeWidth={2.5} />
      <p className="mt-4 text-sm font-medium text-muted animate-pulse">
        Loading the product details...
      </p>
    </div>
  )

  //coding, the if product not found
  if (!product) return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-6">
      <div className="text-center max-w-sm">
        <div className="bg-sunken w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-border">
          <PackageSearch className="w-10 h-10 text-muted" strokeWidth={1.5} />
        </div>
        
        <h2 className="font-display text-2xl font-bold text-main mb-3">
          {"Product not found!"}
        </h2>
        <p className="text-subtle text-sm mb-8">
          {"The product you're looking for might have been moved or is no longer available"}
        </p>

        <Link 
          href="/store" 
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand text-white rounded-xl 
            font-medium text-sm hover:bg-brand-hover transition-all shadow-sm active:scale-95 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        </Link>
      </div>
    </div>
  )


  const imageUrl = imgError
    ? 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop'
    : getProductImage(product)

  const isOutOfStock = product.stock === 0

  return (
    <div className="min-h-screen bg-surface">
      {/*coding the Navbar */}
      <nav className="sticky top-0 z-50 border-b border-border
        bg-page/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/*the enterprise platform Logo */}
          <Link href="/store" className="flex items-center gap-2.5 group">
             <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center 
                overflow-hidden shadow-sm transition-transform group-hover:scale-105">
                <Image
                  src="/shopifyLogo.jpg"          
                  alt="enterprise-platform Logo"
                  width={120}               
                  height={120}
                  className="object-contain p-0"
                  priority                
                />
              </div>
            <span className="font-display font-bold text-lg text-main">
              Enterprise-Platform
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <CartButton />
            {user ? (
              <Link href="/dashboard"
                className="hidden sm:flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg 
                  border border-border text-subtle hover:bg-sunken transition-all active:scale-95">
                <LayoutDashboard className="h-4 w-4" strokeWidth={2} />
                <span>Dashboard</span>
              </Link>
            ) : (
              <Link href="/login"
                className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg 
                  bg-brand text-white hover:bg-brand-hover transition-all 
                  duration-200 font-medium shadow-sm active:scale-95 group"
              >
                <LogIn className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Professional Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center gap-2 text-xs md:text-sm text-muted">
          <Link href="/store" className="hover:text-brand transition-colors flex items-center gap-1.5">
            <Store className="h-3.5 w-3.5" />
            Store
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          <span className="hover:text-brand cursor-pointer transition-colors">{product.category}</span>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          <span className="text-main font-semibold truncate max-w-37.5 md:max-w-xs">
            {product.name}
          </span>
        </div>
      </div>

      {/* ── Product Detail Layout ── */}
      <div className="max-w-7xl mx-auto px-6 py-6 lg:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          
          {/* the Image Container */}
          <div className="card-shopify overflow-hidden group bg-sunken">
            <div className="relative aspect-4/3 overflow-hidden">
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority 
                onError={() => setImgError(true)}
              />
              {/* Coding the out of Stock Ribbon */}
              {isOutOfStock && (
                <div className="absolute top-4 left-4">
                  <span className="bg-page/90 backdrop-blur-md text-main text-[10px] font-bold px-3 py-1.5 rounded-full border border-border shadow-sm uppercase">
                    Sold Out
                  </span>
                </div>
              )}
            </div>
          </div>


          {/*coding the Product Details */}
          <div className="flex flex-col justify-center space-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider
                text-brand bg-brand-50 px-3 py-1.5 rounded-full border border-brand/10">
                {product.category}
              </span>
              
              <h1 className="font-display text-3xl md:text-4xl font-bold text-main mt-4 mb-3">
                {product.name}
              </h1>
              
              {product.description && (
                <p className="text-subtle text-base leading-relaxed max-w-prose">
                  {product.description}
                </p>
              )}
            </div>

            {/* the enterprise pricing */}
            <div className="flex items-center gap-3 py-4 border-y border-border/50">
              <span className="font-display text-4xl font-bold text-brand">
                ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              
              <span className="text-xs text-muted font-medium">
                Tax included
              </span>
            </div>

            {/*the enterprise stock status ── */}
            <div className="flex items-center gap-3">
              <div className={`relative flex h-3 w-3`}>
                {/* Pulse animation for 'In Stock' status */}
                {!isOutOfStock && (
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    product.stock < 10 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`} />
                )}
                <span className={`relative inline-flex rounded-full h-3 w-3 ${
                  isOutOfStock ? 'bg-red-500' :
                  product.stock < 10 ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
              </div>
              <span className="text-sm font-medium text-subtle">
                {isOutOfStock ? 'Out of stock' :
                 product.stock < 10 ? `Only ${product.stock} left in stock!` :
                 `${product.stock} available in stock`}
              </span>
            </div>

            {/*The enterprise Quantity Selector */}
            {!isOutOfStock && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-6">
                  <div className="flex items-center bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-11 h-11 flex items-center justify-center
                        hover:bg-sunken transition-colors text-main border-r border-border"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    
                    <span className="w-14 text-center font-bold text-main text-base">
                      {quantity}
                    </span>
                    
                    <button
                      onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                      className="w-11 h-11 flex items-center justify-center
                        hover:bg-sunken transition-colors text-main border-l border-border"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Total Price</span>
                    <span className="text-lg font-bold text-main">
                      ${(product.price * quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Action Buttons ── */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-2 py-4 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-95 ${
                  isOutOfStock
                    ? 'bg-sunken text-muted cursor-not-allowed'
                    : added
                    ? 'bg-emerald-600 text-white shadow-emerald-200/50'
                    : 'bg-brand hover:bg-brand-hover text-white hover:shadow-lg'
                }`}
              >
                {added ? (
                  <>
                    <CheckCircle2 className="h-5 w-5" strokeWidth={2.5} />
                    <span>Added to Cart!</span>
                  </>
                ) : isOutOfStock ? (
                  <span>Out of Stock</span>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" strokeWidth={2.5} />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <Link href="/store"
                className="flex-1 px-5 py-4 rounded-xl border border-border
                  text-subtle hover:bg-sunken hover:text-main
                  transition-all text-sm font-bold flex items-center justify-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Link>
            </div>

            {/* coding the enterprise badges*/}
            <div className="grid grid-cols-3 gap-3 pt-8 mt-4 border-t border-border/50">
              {[
                { icon: ShieldCheck, label: 'Secure Payment' },
                { icon: Truck, label: 'Fast Delivery' },
                { icon: RefreshCcw, label: 'Easy Returns' },
              ].map((badge) => (
                <div key={badge.label}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl
                    bg-sunken/50 border border-border/40 text-center transition-colors hover:bg-sunken">
                  <badge.icon className="h-6 w-6 text-brand" strokeWidth={1.5} />
                  <span className="text-[10px] uppercase tracking-wider text-muted font-bold">
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}