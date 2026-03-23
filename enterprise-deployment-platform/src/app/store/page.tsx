'use client'
import { useState, useMemo } from 'react'
import { useAuth } from '@/lib/contexts/AuthContext'
import { ThemeToggle } from '@/components/ThemeToggle'
import { CartButton } from '@/components/CartSidebar'
import { getProductImage } from '@/lib/images'
import { useProducts } from '@/lib/hooks/useStore'
import Link from 'next/link'
import Image from 'next/image'
import { 
  Search, 
  LayoutDashboard, 
  LogIn, 
  ArrowRight, 
  Package, 
  Truck, 
  ShieldCheck, 
  RefreshCcw,
} from 'lucide-react'



interface Product {
  id: string
  name: string
  price: number
  stock: number
  category: string
  description?: string | null
  imageUrl?: string | null
}

export default function StorePage() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [imgError, setImgError] = useState<Record<string, boolean>>({})

  //implementing the SWR caching, auto-revalidation and also possible error
  const { products, isLoading, error } = useProducts()

  const categories = useMemo(() => {
    const cats = [...new Set(products.map((p: Product) => p.category))]
    return ['All', ...cats]
  }, [products])

  const filtered = useMemo(() => {
    let result = products.filter((p: Product) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory
      return matchesSearch && matchesCategory
    })

    if (sortBy === 'price-asc') result = [...result].sort((a: Product, b: Product) => a.price - b.price)
    if (sortBy === 'price-desc') result = [...result].sort((a: Product, b: Product) => b.price - a.price)
    if (sortBy === 'name') result = [...result].sort((a: Product, b: Product) => a.name.localeCompare(b.name))

    return result
  }, [products, search, selectedCategory, sortBy])

  return (
    <div className="min-h-screen bg-surface">

      {/*The enterprise Navbar */}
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


          {/* Search — desktop */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-4 w-4 pointer-events-none" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-border
                  bg-surface text-main text-sm
                  focus:outline-none focus:ring-2 focus:ring-brand
                  placeholder-muted transition"
              />
            </div>
          </div>


          {/*creating the theme and the cartButton  */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <CartButton />
            {user ? (
              <Link href="/dashboard"
                className="hidden sm:block text-sm px-3 py-1.5 rounded-lg
                  border border-border text-subtle hover:bg-sunken transition">
                <LayoutDashboard className="h-4 w-4" />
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

        {/* The enterprise Mobile search */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted h-4 w-4 pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-border
                bg-surface text-main text-sm
                focus:outline-none focus:ring-2 focus:ring-brand
                placeholder-muted transition"
            />
          </div>
        </div>
      </nav>

      {/*The enterprise platform hero banner */}
      <div className="relative overflow-hidden bg-linear-to-br from-brand-hover via-brand to-emerald-600">
        <div className="absolute inset-0 opacity-10 bg-dot-pattern" />
        <div className="absolute right-0 top-0 w-1/2 h-full opacity-20 bg-glass-gradient" />
        <div className="max-w-7xl mx-auto px-6 py-2 md:py-2 relative">
          <div className="max-w-xl">
            <h6 className="font-display text-2xl md:text-2xl font-semibold
              text-white mb-1 leading-tight">
              E-COMMERCE PLATFORM (SHOPIFY-STYLE)
            </h6>
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm
              text-white text-1xl font-semibold px-2 py-1 rounded-full
              border border-white/30 mb-1">
              <b>New arrivals @ enterprise-platform</b>
            </div>
            <p className="text-brand-50 text-base md:text-lg mb-6">
              {"Feel free to shop the latest electronics, gadgets, and lots more..."}
            </p>


            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: `${products.length} Products`, icon: Package },
                { label: 'Fast Delivery', icon: Truck },
                { label: 'Secure Checkout', icon: ShieldCheck },
                { label: 'Easy Returns', icon: RefreshCcw },
              ].map((item) => (
                <span key={item.label}
                  className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs
                    px-3 py-1.5 rounded-full border border-white/30">
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>


          {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/*The SWR error banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500
            p-4 rounded-xl mb-6 text-sm flex items-center gap-2">
            Fail to load products. Retrying!
          </div>
        )}

        {/* Filters row */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Category pills */}
          <div className="flex gap-2 flex-wrap flex-1">
            {categories.map((cat: string) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium
                  transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-brand text-white shadow-sm scale-105'
                    : 'bg-page text-subtle border border-border hover:border-brand hover:text-brand'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="px-4 py-2 rounded-xl border border-border
              bg-page text-main text-sm
              focus:outline-none focus:ring-2 focus:ring-brand cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted">
            Showing{' '}
            <span className="font-semibold text-main">
              {filtered.length}
            </span>{' '}
            products
            {selectedCategory !== 'All' && (
              <span className="text-brand"> in {selectedCategory}</span>
            )}
            {search && (
              <span> for {"\""}<span className="text-brand">{search}</span>{"\""}</span>
            )}
          </p>
          {/* SWR live indicator */}
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </div>
        </div>


        {/* ── Loading Skeletons ── */}
        {isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card-shopify overflow-hidden animate-pulse">
                <div className="bg-sunken" style={{ aspectRatio: '4/3' }} />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-sunken rounded w-3/4" />
                  <div className="h-3 bg-sunken rounded w-1/2" />
                  <div className="h-5 bg-sunken rounded w-1/3 mt-3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* the enterprise Empty State ── */}
        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-24">
              <div className="bg-sunken w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-muted" />
              </div>
            <h3 className="font-display text-xl font-semibold text-main mb-2">
              No products found
            </h3>
            <p className="text-muted mb-6">
              {"Try a different search term or category"}
            </p>
            <button
              onClick={() => { setSearch(''); setSelectedCategory('All') }}
              className="px-6 py-2.5 bg-brand text-white rounded-xl
                font-medium text-sm hover:bg-brand-hover transition"
            >
              Clear filters
            </button>
          </div>
        )}


        {/* ── Products Grid ── */}
        {!isLoading && filtered.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((product: Product, i: number) => (
              <ProductCard
                key={product.id}
                product={product}
                index={i}
                imgError={imgError}
                setImgError={setImgError}
              />
            ))}
          </div>
        )}
      </div>
      {/* The enterprise Footer */}
      <footer className="border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row items-center
            justify-between gap-6">
            <div className="flex items-center gap-2.5 group">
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
              <span className="font-display font-bold text-main">
                enterprise-platform
              </span>
            </div>
            <p className="text-sm text-muted">
              {"© 2026 enterprise-platform. E-commerce (Shopify Style)."}
            </p>
            <div className="flex gap-5 text-sm text-muted">
              <Link href="/login"
                className="hover:text-brand transition">
                Admin Portal
              </Link>
              <span className="cursor-pointer hover:text-brand transition">
                Privacy
              </span>
              <span className="cursor-pointer hover:text-brand transition">
                Terms
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>

  )
}

// ── Product Card Component ──
function ProductCard({
  product,
  index,
  imgError,
  setImgError,
}: {
  product: Product
  index: number
  imgError: Record<string, boolean>
  setImgError: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
}) {
  const imageUrl = imgError[product.id]
    ? 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=450&fit=crop'
    : getProductImage(product)

  const isOutOfStock = product.stock === 0

  return (
    <Link href={`/store/${product.id}`}>
      <div
        className="card-shopify overflow-hidden group cursor-pointer h-full
          hover:shadow-md transition-all duration-300"
        style={{ animationDelay: `${index * 40}ms` }}
      >
        {/* Image Container */}
        <div
          className="relative overflow-hidden bg-sunken rounded-t-shopify"
          style={{ aspectRatio: '4/3' }}
        >
          <Image
            src={imageUrl}
            alt={product.name}
            width={500} 
            height={500}
            onError={() =>
              setImgError(prev => ({ ...prev, [product.id]: true }))
            }
            className={`w-full h-full object-cover transition-transform
              duration-500 group-hover:scale-105
              ${isOutOfStock ? 'opacity-50 grayscale' : ''}`}
          />



          {/* Category badge */}
          <div className="absolute top-2 left-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full
              bg-black/50 text-white backdrop-blur-md">
              {product.category.toUpperCase()}
            </span>
          </div>

          {/* Out of stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-page/40 backdrop-blur-[2px]">
              <span className="bg-page text-main text-xs font-bold
                px-3 py-1.5 rounded-full border border-border shadow-sm">
                Out of Stock
              </span>
            </div>
          )}

          {/* Low stock badge */}
          {!isOutOfStock && product.stock < 10 && (
            <div className="absolute top-2 right-2">
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full
                bg-amber-500 text-white shadow-sm uppercase">
                Only {product.stock} left!
              </span>
            </div>
          )}

          {/* Hover overlay */}
          {!isOutOfStock && (
            <div className="absolute inset-0 transition-all duration-300
                flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
                <span className="bg-page text-brand text-xs font-bold
                  px-4 py-2 rounded-full shadow-lg border border-border inline-flex items-center gap-2">
                  View Details <ArrowRight className="h-3.5 w-3.5" />
                </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-sm text-main
            group-hover:text-brand transition-colors line-clamp-2 mb-1">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-xs text-muted line-clamp-1 mb-2">
              {product.description}
            </p>
          )}
          <div className="flex items-center justify-between mt-2">
            <span className="text-lg font-bold text-brand">
              ${product.price.toFixed(2)}
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              isOutOfStock
                ? 'bg-red-500/10 text-red-500'
                : 'bg-emerald-500/10 text-emerald-500'
            }`}>
              {isOutOfStock ? 'Sold out' : 'In stock'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
