'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { UserPlus, Mail, Lock, User, Loader2, AlertCircle} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await register(email, password, name)
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push('/login')
    }
  }

  const inputClasses = "w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl text-main text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all placeholder:text-muted/50"
  const labelClasses = "block text-[10px] uppercase tracking-widest font-bold text-subtle mb-1.5"

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="bg-page p-8 rounded-2xl shadow-xl border border-border w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        
        {/* Logo/Header Area */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-brand rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand/20">
            {/* <ShoppingBag className="text-white h-7 w-7" strokeWidth={2} />
             */}
              <Image
                src="/shopifyLogo.jpg"          
                alt="enterprise-platform Logo"
                width={120}               
                height={120}
                className="object-contain p-0"
                priority                
              />
          </div>
          <h1 className="font-display text-2xl font-bold text-main">Enterprise Platform</h1>
          <p className="text-sm text-muted mt-1">Create Account </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-xs font-medium flex items-center gap-3">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name Field */}
          <div>
            <label className={labelClasses}>Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className={inputClasses}
                placeholder="Abbas Ibrahim"
              />
            </div>
          </div>

          {/* Email Field */}
          <div>
            <label className={labelClasses}>Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={inputClasses}
                placeholder="abbasibrahim@gmail.com"
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className={labelClasses}>Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className={inputClasses}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand text-white py-3.5 rounded-xl font-bold text-sm hover:bg-brand-hover disabled:opacity-50 transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <UserPlus className="h-4 w-4 transition-transform group-hover:scale-110" />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <p className="text-sm text-muted mt-8 text-center">
          Already have an account?{' '}
          <Link href="/login" className="text-brand font-bold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
