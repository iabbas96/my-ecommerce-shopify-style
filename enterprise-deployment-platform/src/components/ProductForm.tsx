'use client'
import { useState } from 'react'
import { createProduct } from '@/app/actions/products'
import { PackagePlus, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function ProductForm({ onSuccess }: { onSuccess?: () => void }) {
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    const formData = new FormData(e.currentTarget)
    const form = e.currentTarget 
    const result = await createProduct(formData)

    if (result.error) {
      setError(result.error)
    } else {
      setSuccess(true)
      form.reset() 
      onSuccess?.()
    }
    setLoading(false)
  }

  const inputClasses = "w-full border border-border rounded-xl px-4 py-2.5 bg-surface text-main text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all placeholder:text-muted/50"
  const labelClasses = "block text-[10px] uppercase tracking-widest font-bold text-subtle mb-1.5"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* The enterprise status banners */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl text-xs font-medium flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 p-4 rounded-xl text-xs font-medium flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>A new Product created successfully!</span>
        </div>
      )}

      {/* The enterprise platform form fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClasses}>Product Name *</label>
          <input name="name" required className={inputClasses} placeholder="e.g. iPhone 15 Pro" />
        </div>
        <div>
          <label className={labelClasses}>Category *</label>
          <input name="category" required className={inputClasses} placeholder="e.g. Electronics" />
        </div>
        <div>
          <label className={labelClasses}>Price ($) *</label>
          <input name="price" type="number" step="0.01" required className={inputClasses} placeholder="999.99" />
        </div>
        <div>
          <label className={labelClasses}>Stock Quantity *</label>
          <input name="stock" type="number" required className={inputClasses} placeholder="100" />
        </div>
      </div>

      <div>
        <label className={labelClasses}>Description</label>
        <textarea name="description" rows={3} className={inputClasses} placeholder="Describe the key features..." />
      </div>

      {/*The enterprise submit action */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-brand text-white py-4 rounded-xl font-bold text-sm hover:bg-brand-hover disabled:opacity-50 transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 group"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Creating A Product...</span>
          </>
        ) : (
          <>
            <PackagePlus className="h-4 w-4 transition-transform group-hover:scale-110" />
            <span>Create Product</span>
          </>
        )}
      </button>
    </form>
  )
}
