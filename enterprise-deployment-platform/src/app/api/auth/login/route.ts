import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/prisma'
import { rateLimit, getClientIP, auditLog } from '@/lib/security'

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})


export async function POST(req: NextRequest) {
    //The Rate limit login attempts for fraud prevention
  const ip = getClientIP(req)
  const { allowed } = rateLimit(`login-${ip}`, 5, 60000)

  if (!allowed) {
    auditLog('RATE_LIMIT_EXCEEDED', null, 'auth/login', { ip })
    return NextResponse.json(
      { error: 'Too many login attempts. Please try again in 1 minute.' },
      { status: 429 }
    )
  }

  try {
    const body = await req.json()
    const validated = LoginSchema.parse(body)

    // Finding a particular user
    const user = await prisma.user.findUnique({
      where: { email: validated.email }
    })

    if (!user || !await bcrypt.compare(validated.password, user.password)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    // Generating the JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    )

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    })

    // Setting the httpOnly cookie
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return response
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ errors: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to login' }, { status: 500 })
  }
}