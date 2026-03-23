'use client'
import { useEffect } from 'react'
import { reportWebVitals, measurePageLoad } from '@/lib/monitoring'


interface LayoutShift extends PerformanceEntry {
  value: number
  hadRecentInput: boolean
}

interface PerformanceEventTiming extends PerformanceEntry {
  processingStart: number
}


export function WebVitals() {
  useEffect(() => {
    measurePageLoad()

    //For Observing the largest contentful paint
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          const lastEntry = entries[entries.length - 1]
          reportWebVitals({
            name: 'LCP',
            value: lastEntry.startTime,
            rating: lastEntry.startTime < 2500 ? 'good' : lastEntry.startTime < 4000 ? 'needs-improvement' : 'poor',
            delta: lastEntry.startTime,
            id: 'lcp-' + Date.now(),
          })
        })
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] })

        //To Observe First Input Delay
        const fidObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            const fidEntry = entry as PerformanceEventTiming
            const value = fidEntry.processingStart - fidEntry.startTime
            reportWebVitals({
              name: 'FID',
              value,
              rating: value < 100 ? 'good' : value < 300 ? 'needs-improvement' : 'poor',
              delta: value,
              id: 'fid-' + Date.now(),
            })
          })
        })
        fidObserver.observe({ entryTypes: ['first-input'] })

        //To Observe Cumulative Layout Shift
        const clsObserver = new PerformanceObserver((list) => {
          let clsValue = 0
          list.getEntries().forEach((entry) => {
            const clsEntry = entry as LayoutShift
            if (!clsEntry.hadRecentInput) {
              clsValue += clsEntry.value
            }
          })
          reportWebVitals({
            name: 'CLS',
            value: clsValue,
            rating: clsValue < 0.1 ? 'good' : clsValue < 0.25 ? 'needs-improvement' : 'poor',
            delta: clsValue,
            id: 'cls-' + Date.now(),
          })
        })
        clsObserver.observe({ entryTypes: ['layout-shift'] })

        return () => {
          lcpObserver.disconnect()
          fidObserver.disconnect()
          clsObserver.disconnect()
        }
      } catch (e) {
        console.error('PerformanceObserver error:', e)
      }
    }
  }, [])

  return null
}