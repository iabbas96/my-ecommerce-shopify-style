// Core Web Vitals & Performance Monitoring
export function reportWebVitals(metric: {
  name: string
  value: number
  rating: string
  delta: number
  id: string
}) {
  //Sending the Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Web Vitals] ${metric.name}:`, {
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
    })
  }

  // Sending to analytics endpoint in production
  if (process.env.NODE_ENV === 'production') {
    fetch('/api/monitoring/vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric),
      keepalive: true,
    }).catch(console.error)
  }
}

// The Error tracking
export function trackError(error: Error, context?: Record<string, unknown>) {
  console.error('[Error Tracker]', {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' ? window.location.href : 'server',
  })

  if (process.env.NODE_ENV === 'production') {
    fetch('/api/monitoring/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
      }),
      keepalive: true,
    }).catch(console.error)
  }
}

//The Conversion tracking
export function trackConversion(event: string, data?: Record<string, unknown>) {
  console.log('[Conversion]', {
    event,
    data,
    timestamp: new Date().toISOString(),
  })

  if (process.env.NODE_ENV === 'production') {
    fetch('/api/monitoring/conversions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, data, timestamp: new Date().toISOString() }),
      keepalive: true,
    }).catch(console.error)
  }
}

// The Inventory alert
export function checkInventoryAlert(
  productName: string,
  stock: number,
  threshold = 10
) {
  if (stock <= threshold) {
    console.warn('[Inventory Alert]', {
      product: productName,
      stock,
      threshold,
      severity: stock === 0 ? 'CRITICAL' : 'WARNING',
      timestamp: new Date().toISOString(),
    })
  }
}

//the Performance measurement
export function measurePageLoad() {
  if (typeof window === 'undefined') return

  window.addEventListener('load', () => {
    const navigation = performance.getEntriesByType(
      'navigation'
    )[0] as PerformanceNavigationTiming

    if (navigation) {
      const metrics = {
        dns: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcp: navigation.connectEnd - navigation.connectStart,
        ttfb: navigation.responseStart - navigation.requestStart,
        domLoad: navigation.domContentLoadedEventEnd - navigation.startTime,
        fullLoad: navigation.loadEventEnd - navigation.startTime,
      }
      console.log('[Page Load Metrics]', metrics)
    }
  })
}