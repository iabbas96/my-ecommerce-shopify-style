'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { ThemeToggle } from '@/components/ThemeToggle'
import { ProductCard } from '@/components/ProductCard'
import ProductForm from '@/components/ProductForm'
import OrderForm from '@/components/OrderForm'
import { useProducts, useOrders, useInventory, useAnalytics } from '@/lib/hooks/useStore'
import Link from 'next/link'
import Image from 'next/image'
import {Hand,LayoutDashboardIcon, Loader2,Package,PackageOpen,Box,AlertCircle,PackagePlus,ShoppingCart,ShoppingBag,TrendingUp,Users,AlertTriangle,LogOut, ShieldCheck,PlusCircle,Plus,ExternalLink} from 'lucide-react';
import { checkInventoryAlert } from '@/lib/monitoring'



const statusStyles: Record<string, string> = {
  PENDING:    'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
  PROCESSING: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20',
  SHIPPED:    'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20',
  DELIVERED:  'bg-brand/10 text-brand dark:text-brand border border-brand/20',
  CANCELLED:  'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20',
}

export default function DashboardPage() {
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('overview')
  const { products, isLoading: productsLoading, mutate: mutateProducts } = useProducts()
  const { orders, isLoading: ordersLoading, mutate: mutateOrders } = useOrders()
  const { inventory } = useInventory()

  const dataLoading = productsLoading || ordersLoading
  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  const { analytics} = useAnalytics()
  useEffect(() => {
    products.forEach(p => checkInventoryAlert(p.name, p.stock))
  }, [products])

  const refreshProducts = () => mutateProducts()
  if (loading) return (

    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="text-center">
        <Loader2 
          className="w-8 h-8 text-brand animate-spin mx-auto mb-3" 
          strokeWidth={2.5} 
        />
        
        <p className="text-muted text-sm font-medium animate-pulse">
          {"Loading the enterprise platform dashboard..."}
        </p>
      </div>
    </div>

  )

  if (!user) return null

      const stats = [
        { 
          label: 'Total Products', 
          value: products.length, 
          icon: <Package size={20} strokeWidth={2} />, 
          color: 'from-blue-500 to-blue-600' 
        },
        { 
          label: 'Total Orders', 
          value: orders.length, 
          icon: <ShoppingCart size={20} strokeWidth={2} />, 
          color: 'from-emerald-500 to-emerald-600' 
        },

        { 
          label: 'Avg Order', 
          value: `$${analytics?.overview?.avgOrderValue?.toFixed(2) || '0.00'}`, 
          icon: <TrendingUp size={20} strokeWidth={2} />, 
          color: 'from-amber-500 to-amber-600' 
        },
        { 
          label: 'Users', 
          value: analytics?.overview?.totalUsers || 0, 
          icon: <Users size={20} strokeWidth={2} />, 
          color: 'from-pink-500 to-pink-600' 
        },
        { 
          label: 'Low Stock', 
          value: inventory?.summary?.lowStock || 0, 
          icon: <AlertTriangle size={20} strokeWidth={2} />, 
          color: 'from-red-500 to-red-600' 
        },
      ];

    const tabs = ['overview', 'products', 'orders', 'add product', 'add order']

    return (
      <div className="min-h-screen bg-surface">
        {/* The Navbar */}
        <nav className="sticky top-0 z-50 border-b border-border bg-page/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Enterprise Platform Logo */}
              <Link href="/store" className="flex items-center gap-2.5 group">
                <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center 
                    overflow-hidden shadow-sm transition-transform group-hover:scale-105">
                  <Image
                    src="/shopifyLogo.jpg"          
                    alt="enterprise-platform Logo"
                    width={32}             
                    height={32}
                    className="object-contain"
                    priority                
                  />
                </div>
                <span className="font-display font-bold text-lg text-main tracking-tight">
                  Enterprise-Platform
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              {/* User Status Badge */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-sunken">              
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-medium text-subtle">
                  {user.name || user.email}
                </span>
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full 
                  bg-brand/10 text-brand font-bold border border-brand/20">
                  <ShieldCheck size={10} />
                  {user.role}
                </span>
              </div>

              <ThemeToggle />

              {/* Logout Button */}            
              <button
                onClick={handleLogout}
                className="p-1 md:px-1 md:py-1 rounded-lg
                  text-subtle hover:text-red-700 hover:bg-red-50 
                  dark:hover:bg-red-950/30 border border-border 
                  hover:border-red-200 transition-all duration-200"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="min-h-screen bg-surface"> 
          <div className="max-w-7xl mx-auto px-6 py-8 text-main">  
            {/* Header */}
            <div className="mb-8 animate-slide-up">
              <div className="p-2 bg-brand/10 rounded-lg">
                <LayoutDashboardIcon size={24} className="text-brand" strokeWidth={2} />
              </div>
              <h1 className="font-display text-3xl font-bold text-main tracking-tight">
                Dashboard
              </h1>
              <p className="flex items-center gap-2 text-muted mt-1 font-medium">
                Welcome back, {user.name || 'Admin'}
                {/* Waving hand icon with brand color and a slight hover tilt */}
                <Hand 
                  size={18} 
                  className="text-brand transform -rotate-12 transition-transform hover:rotate-12" 
                  strokeWidth={2.5}
                />
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
              {stats.map((stat) => (
                <div key={stat.label} className="card-shopify p-4 md:p-5 animate-slide-up">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-shopify bg-linear-to-br ${stat.color}
                      flex items-center justify-center text-white shadow-sm`}>
                      {stat.icon}
                    </div>
                  </div>
                  
                  <p className="text-2xl font-display font-bold text-main">
                    {stat.value}
                  </p>
                  
                  <p className="text-xs text-muted mt-1 font-medium">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-shopify bg-sunken border border-border mb-6 w-fit">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-shopify text-sm font-medium capitalize transition-all duration-200 ${
                    activeTab === tab
                      ? "bg-page text-main shadow-sm" 
                      : "text-muted hover:text-subtle"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
                {/* Recent Orders */}
                <div className="card p-6">
                  <h2 className="font-display font-semibold text-main mb-4">
                    Recent Orders
                  </h2>
                  <div className="space-y-3">
                    {orders.slice(0, 5).map(order => (
                      <div key={order.id}
                        className="flex justify-between items-center p-3 rounded-shopify
                          bg-surface hover:bg-sunken transition-colors group">
                        <div>
                          <p className="text-sm font-medium text-main">
                            {order.user?.email}
                          </p>
                          <p className="text-xs text-muted mt-0.5">
                            {order.items.length} item(s) · {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-main">
                            ${order.total.toFixed(2)}
                          </p>
                          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full mt-1 inline-block font-bold
                            ${statusStyles[order.status] || ''}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    
                    {orders.length === 0 && (
                      <div className="text-center py-12">
                        <div className="bg-sunken w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                          <ShoppingBag className="w-6 h-6 text-muted" strokeWidth={1.5} />
                        </div>
                        <p className="text-sm text-muted font-medium">No orders yet</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inventory Status */}
                <div className="card-shopify p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Box className="w-5 h-5 text-brand" />
                    <h2 className="font-display font-semibold text-main">
                      Inventory Status
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {products.slice(0, 5).map(product => (
                      <div key={product.id}
                        className="flex justify-between items-center p-3 rounded-shopify
                          bg-surface hover:bg-sunken transition-colors group">
                        
                        <div className="flex items-center gap-2">
                          {product.stock < 10 && (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          )}
                          <p className="text-sm font-medium text-main">
                            {product.name}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Progress bar track uses sunken color */}
                          <div className="w-24 h-1.5 rounded-full bg-sunken overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                product.stock === 0 ? 'bg-red-500' :
                                product.stock < 10 ? 'bg-amber-500' : 'bg-brand'
                              }`}
                              style={{ width: `${Math.min((product.stock / 100) * 100, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-muted w-12 text-right">
                            {product.stock}
                          </span>
                        </div>
                      </div>
                    ))}

                    {products.length === 0 && (
                      <div className="text-center py-12">
                        <PackageOpen className="w-10 h-10 text-muted mx-auto mb-3" strokeWidth={1.5} />
                        <p className="text-sm text-muted font-medium">No products yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Products Tab */}
            {activeTab === 'products' && (
              <div className="animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {products.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                  
                  {products.length === 0 && !dataLoading && (
                    <div className="col-span-full card-shopify py-20 bg-page flex flex-col items-center">
                      <div className="bg-sunken w-20 h-20 rounded-full flex items-center justify-center mb-6">
                        <Package className="w-10 h-10 text-muted" strokeWidth={1.5} />
                      </div>
                      
                      <h3 className="text-main font-display font-bold text-xl mb-2">
                        No products yet
                      </h3>
                      <p className="text-muted text-sm max-w-xs text-center mb-8">
                        Start building your catalog by adding your first item to the platform.
                      </p>
                      
                      <button
                        onClick={() => setActiveTab('add product')}
                        className="flex items-center gap-2 px-6 py-2.5 bg-brand text-white rounded-shopify 
                          text-sm font-bold hover:bg-brand-hover transition-all shadow-sm hover:shadow-md"
                      >
                        <PackagePlus size={18} />
                        Add your first product
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="card-shopify overflow-hidden animate-fade-in">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-150 md:min-w-full">
                    <thead>
                      <tr className="border-b border-border bg-surface">
                        {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date'].map(h => (
                          <th key={h} className="px-5 py-3 text-left text-[10px] font-bold 
                            text-muted uppercase tracking-widest">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-page">
                      {orders.map(order => (
                        <tr key={order.id}
                          className="hover:bg-sunken transition-colors group">
                          <td className="px-5 py-4 text-xs font-mono text-muted flex items-center gap-2">
                            #{order.id.slice(0, 8)}
                            <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 text-brand transition-opacity" />
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-main">
                            {order.user?.email}
                          </td>
                          <td className="hidden md:table-cell px-5 py-4 text-sm text-subtle italic">
                            {/* Check if items exist, then map carefully */}
                            {order.items && order.items.length > 0 
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              ? order.items.map((it: any) => it.product?.name || it.name || 'Product').join(', ').slice(0, 30) + '...'
                              : 'No items'}
                          </td>
                          <td className="px-5 py-4 text-sm font-bold text-main">
                            ${order.total.toFixed(2)}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold
                              ${statusStyles[order.status] || ''}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs text-muted">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {orders.length === 0 && (
                    <div className="text-center py-20 bg-page">
                      <div className="bg-sunken w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShoppingCart className="w-8 h-8 text-muted" strokeWidth={1.5} />
                      </div>
                      <p className="text-main font-medium">{"No orders found"}</p>
                      <p className="text-sm text-muted">{"When customers buy products, they'll appear here."}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Add Product Tab */}
            {activeTab === 'add product' && (
              <div className="max-w-2xl animate-fade-in mx-auto">
                <div className="card-shopify p-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-brand/10 rounded-lg">
                      <Plus className="w-5 h-5 text-brand" />
                    </div>
                    <h2 className="font-display font-bold text-xl text-main">
                      Add New Product
                    </h2>
                  </div>
                  
                  <p className="text-sm text-muted mb-6 ml-11">
                    Fill in the details below to add a product to your catalog
                  </p>

                  <ProductForm onSuccess={() => {
                    refreshProducts()
                    setActiveTab('products')
                  }} />
                </div>
              </div>
            )}

            {/* Adding Order Tab */}
            {activeTab === 'add order' && (
              <div className="max-w-2xl animate-fade-in mx-auto">
                <div className="card-shopify p-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-brand/10 rounded-lg">
                      <PlusCircle className="w-5 h-5 text-brand" />
                    </div>
                    <h2 className="font-display font-bold text-xl text-main">
                      Create New Order
                    </h2>
                  </div>
                  
                  <p className="text-sm text-muted mb-6 ml-11">
                    Place an order for a customer
                  </p>

                  {/* The form will inherit your input styles if they are defined in global.css */}
                  <OrderForm onSuccess={() => {
                    mutateOrders()
                    setActiveTab('orders')
                  }} />
                </div>
              </div>
            )}
                    </div>
        </div>
      </div>
    )
}