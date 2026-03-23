import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  role: z.enum(['ADMIN', 'CUSTOMER']).optional().default('CUSTOMER'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validated = RegisterSchema.parse(body)

    // Checking  if user already exists in the databases
    const existing = await prisma.user.findUnique({
      where: { email: validated.email }
    })
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 })
    }

    // Ensuring the password is hashed
    const hashedPassword = await bcrypt.hash(validated.password, 12)

    // Creating a new user
    const user = await prisma.user.create({
      data: {
        email: validated.email,
        password: hashedPassword,
        name: validated.name,
        role: validated.role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      }
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ errors: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to register user' }, { status: 500 })
  }
}