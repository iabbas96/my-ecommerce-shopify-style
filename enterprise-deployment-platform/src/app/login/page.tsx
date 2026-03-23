'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { ThemeToggle } from '@/components/ThemeToggle'
import { LogIn, Mail, Lock, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'


export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await login(email, password)
    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push('/dashboard')
    }
  }

  const inputClasses = "w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl text-main text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all placeholder:text-muted/50"
  const labelClasses = "block text-[10px] uppercase tracking-widest font-bold text-subtle mb-1.5"

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      {/* Puting the Theme toggle the top right */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/*Coding the Enterprise Platform logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-brand-600 via-brand-500 to-brand-400
            flex items-center justify-center text-white shadow-xl shadow-brand/20 mx-auto mb-4">
            {/* <ShoppingBag className="h-8 w-8" strokeWidth={2} />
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
          <h1 className="font-display text-3xl font-bold text-main">
            Welcome back
          </h1>
          <p className="text-muted text-sm mt-2">
            Sign in to your Enterprise Platform Account
          </p>
        </div>

        <div className="bg-page p-8 rounded-2xl shadow-xl border border-border">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500
              p-4 rounded-xl mb-6 text-xs font-medium flex items-center gap-3">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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
              className="w-full bg-brand text-white py-3.5 rounded-xl font-bold text-sm
                hover:bg-brand-hover disabled:opacity-50 transition-all duration-300
                shadow-md active:scale-[0.98] flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <p className="text-sm text-muted">
              {"Don't have an account?"}{' '}
              <Link href="/register"
                className="text-brand hover:underline font-bold transition-colors">
                Register Now
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
