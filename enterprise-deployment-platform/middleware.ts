import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const { pathname } = request.nextUrl

  // Only these routes require authentication
  const protectedRoutes = ['/dashboard', '/admin']

  // Only these routes redirect away if already logged in
  const authRoutes = ['/login', '/register']

  const isProtectedRoute = protectedRoutes.some(r => pathname.startsWith(r))
  const isAuthRoute = authRoutes.some(r => pathname.startsWith(r))

  // 🔒 Not logged in → trying to access dashboard → redirect to login
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // ✅ Already logged in → trying to access login/register → redirect to dashboard
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // ✅ /store is PUBLIC — no token needed, everyone can access it
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/login',
    '/register',
    // Note: /store is NOT in the matcher — it's fully public
  ]
}