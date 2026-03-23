'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Activity, 
  ArrowLeft, 
  BarChart3, 
  CheckCircle2, 
  Zap, 
  ShieldCheck, 
  ShoppingCart,
  Clock,
  Inbox
} from 'lucide-react'

interface Conversion {
  event: string
  data: Record<string, unknown>
  timestamp: string
}

export default function MonitoringPage() {
  const [conversions, setConversions] = useState<Conversion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/monitoring/conversions').then(r => r.json()),
    ]).then(([convData]) => {
      setConversions(convData.conversions || [])
      setLoading(false)
    })
  }, [])

    const vitalsConfig = [
    { 
        name: 'LCP', 
        label: 'Largest Contentful Paint', 
        good: '< 2.5s', 
            unit: 'ms', 
            icon: Zap 
        },
        { 
            name: 'FID', 
            label: 'First Input Delay', 
            good: '< 100ms', 
            unit: 'ms', 
            icon: Clock 
        },
        { 
            name: 'CLS', 
            label: 'Cumulative Layout Shift', 
            good: '< 0.1', 
            unit: '', 
            icon: Activity 
        },
        { 
            name: 'TTFB', 
            label: 'Time to First Byte', 
            good: '< 800ms', 
            unit: 'ms', 
            icon: ShieldCheck 
        },
    ]

  return (
    <div className="min-h-screen bg-surface p-6 font-sans">
        <div className="max-w-6xl mx-auto">
        
        {/* The Header */}
        <div className="flex items-center gap-4 mb-8">
            <Link 
                href="/dashboard"
                className="flex items-center gap-2 text-sm text-muted hover:text-main transition-colors group"
            >
                <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                Dashboard
            </Link>
            
            <h1 className="text-2xl font-display text-main">
                Performance Monitoring
            </h1>
            
            <div className="flex items-center gap-2 ml-auto px-2.5 py-1 rounded-shopify bg-brand/10 border border-brand/20">
                <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                <span className="text-[10px] font-bold text-brand uppercase tracking-widest">
                Live
                </span>
            </div>
        </div>

        {/* The Core Web Vitals */}
        <div className="card-shopify p-6 mb-6">
            <div className="flex items-center gap-2 mb-6 text-main">
                <BarChart3 size={20} className="text-brand" />
                <h2 className="text-lg font-display">Core Web Vitals</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {vitalsConfig.map((vital) => (
                <div key={vital.name} className="p-4 rounded-shopify bg-sunken border border-border group hover:border-brand transition-all duration-200">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-[10px] font-bold text-muted uppercase tracking-tight">
                            {vital.label}
                        </p>
                        <vital.icon size={14} className="text-muted group-hover:text-brand transition-colors" />
                    </div>

                    <p className="text-2xl font-bold text-main">
                        {vital.name}
                    </p>

                    <div className="flex items-center gap-1.5 mt-2 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={12} />
                        <p className="text-[10px] font-medium uppercase">
                            Target: {vital.good}
                        </p>
                    </div>
                </div>
                ))}
            </div>
        </div>

        {/* API Health */}
        <div className="card p-6 mb-6">
            <Activity size={20} className="text-brand" />
            <h2 className="text-lg font-display text-main">
                API Health Monitor
            </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                '/api/products',
                '/api/orders',
                '/api/inventory',
                '/api/analytics',
                ].map(endpoint => (
                <APIHealthCard key={endpoint} endpoint={endpoint} />
                ))}
          </div>
        </div>

        {/* Conversion Events */}
        <div className="card p-6">
            <ShoppingCart size={20} className="text-brand" />
            <h2 className="text-lg font-display text-main uppercase tracking-tight">
                Recent Conversions ({conversions.length})
            </h2>
          {loading ? (
            <div className="animate-pulse space-y-3">
                {[...Array(3)].map((_, i) => (
                    <div 
                    key={i} 
                    className="h-14 bg-sunken rounded-shopify border border-border" 
                    />
                ))}
            </div>
          ) : conversions.length === 0 ? (
            <div className="text-center py-12 bg-sunken rounded-shopify border border-dashed border-border">
                <Inbox size={32} className="mx-auto text-muted mb-3 opacity-50" />
                <p className="text-sm font-medium text-main">No conversion events yet</p>
                <p className="text-xs text-muted mt-1 font-sans">
                    Events will appear here when customers complete checkouts.
                </p>
            </div>
          ) : (
            <div className="space-y-2">
              {conversions.slice(-10).reverse().map((conv, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-shopify bg-sunken border border-border hover:bg-page transition-colors group">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-shopify bg-brand/10 flex items-center justify-center text-brand">
                            <Zap size={16} />
                        </div>
                        
                        <div>
                            <p className="text-sm font-bold text-main uppercase tracking-tight">
                                {conv.event}
                            </p>
                            <p className="text-[10px] text-muted flex items-center gap-1 mt-0.5">
                                <Clock size={10} />
                                {new Date(conv.timestamp).toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <span className="text-[10px] font-bold uppercase bg-brand/10 text-brand 
                        px-2.5 py-1 rounded-full border border-brand/20">
                        Verified
                    </span>
                </div>

              ))}
            </div>
          )}
        </div>

        {/* The Security Scan */}
        <div className="card-shopify p-6 mt-6">
          <div className="flex items-center gap-2 mb-6">
            <ShieldCheck size={20} className="text-brand" />
            <h2 className="text-lg font-display text-main">
              Security Compliance Scan
            </h2>
          </div>          
          <SecurityScan />
        </div>

      </div>
    </div>
  )
}

function APIHealthCard({ endpoint }: { endpoint: string }) {
  const [status, setStatus] = useState<'checking' | 'healthy' | 'error'>('checking')
  const [latency, setLatency] = useState<number | null>(null)

  useEffect(() => {
    const start = Date.now()
    fetch(endpoint)
      .then(() => {
        setLatency(Date.now() - start)
        setStatus('healthy')
      })
      .catch(() => setStatus('error'))
  }, [endpoint])

  return (
    <div className="p-4 rounded-shopify bg-sunken border border-border">
      <div className="flex items-center gap-2 mb-1">
        <div className={`w-2 h-2 rounded-full ${
          status === 'checking' ? 'bg-amber-500 animate-pulse' :
          status === 'healthy' ? 'bg-emerald-500' : 'bg-red-500'
        }`} />
        <span className="text-[10px] font-bold uppercase tracking-wider text-main">
          {status === 'checking' ? 'Checking...' :
           status === 'healthy' ? 'Healthy' : 'Error'}
        </span>
      </div>
      <p className="text-[11px] font-medium text-muted truncate">{endpoint.replace('/api/', '')}</p>
      {latency && (
        <p className="text-xs text-emerald-500 mt-1">{latency}ms</p>
      )}
    </div>
  )
}

//the security scan function
function SecurityScan() {
  const [scan, setScan] = useState<{
    summary: { total: number; passed: number; failed: number; score: number }
    checks: { check: string; status: string; details: string }[]
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/security/scan')
      .then(r => r.json())
      .then(data => {
        setScan(data)
        setLoading(false)
      })
  }, [])

  if (loading) return (
    <div className="animate-pulse space-y-2">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-10 bg-sunken rounded-shopify border border-border/50" />
      ))}
    </div>
  )

  return (
    <div>
      {/* The Score */}
      <div className="flex items-center gap-4 mb-4 p-4 rounded-xl
        bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200
        dark:border-emerald-800">
        <div className="text-4xl font-bold text-emerald-600">
          {scan?.summary.score}%
        </div>
        <div>
          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
            Security Score
          </p>
          <p className="text-sm text-emerald-600 dark:text-emerald-500">
            {scan?.summary.passed}/{scan?.summary.total} checks passed
          </p>
        </div>
      </div>

      {/* Checks */}
      <div className="space-y-2">
        {scan?.checks.map((check, i) => (
          <div key={i} className="flex items-center justify-between p-4 rounded-shopify bg-sunken border border-border transition-colors hover:bg-page">
            <div>
              <p className="text-sm font-bold text-main uppercase tracking-tight">
                {check.check}
              </p>
              <p className="text-[11px] text-muted leading-relaxed">
                {check.details}
              </p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              check.status === 'pass'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {check.status === 'pass' ? '✓ Pass' : '✗ Fail'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}