'use client'
import { useTheme } from 'next-themes' // or your custom theme hook
import { Sun, Moon } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

// This tells ESLint you know what you're doing for this specific line
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])
  if (!mounted) return <div className="w-9 h-9" />

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="w-9 h-9 flex items-center justify-center rounded-lg border border-border 
        bg-page text-muted hover:text-brand hover:border-brand transition-all duration-200 
        hover:bg-sunken shadow-sm active:scale-95"
      aria-label="Toggle Theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-4.5 w-4.5 transition-all rotate-0 scale-100" strokeWidth={2} />
      ) : (
        <Moon className="h-4.5 w-4.5 transition-all rotate-0 scale-100" strokeWidth={2} />
      )}
    </button>
  )
}
