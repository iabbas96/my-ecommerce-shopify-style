'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  id: string
  email: string
  name: string | null
  role: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ error?: string }>
  logout: () => Promise<void>
  register: (email: string, password: string, name?: string) => Promise<{ error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Checking  if the user is logged in on mount
    useEffect(() => {
      let isMounted = true;
      
      const checkUser = async () => {
        try {
          const res = await fetch('/api/auth/me');
          if (!res.ok) throw new Error('Not authenticated');
          const data = await res.json();
          if (isMounted && data?.id) setUser(data);
        } catch {
          if (isMounted) setUser(null);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      checkUser();
      return () => { isMounted = false; }; 
    }, []);

    const login = async (email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        
        const data = await res.json();
        if (!res.ok) return { error: data.error || 'Login failed' };
        
        // Ensure we set the user object exactly as returned by your API
        setUser(data.user);
        return {};
      } catch{
        return { error: 'Connection error. Please try again.' };
      }
    };


  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }

  const register = async (email: string, password: string, name?: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      })
      const data = await res.json()
      if (!res.ok) return { error: data.error }
      return {}
    } catch {
      return { _error: 'Registration failed' }
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}