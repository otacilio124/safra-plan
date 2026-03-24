import { Router } from 'express'
import type { Request, Response } from 'express'

import { prisma } from '../lib/prisma.js'
import { signAccessToken } from '../lib/jwt.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { requireAuth } from '../middleware/auth.js'
import { loginSchema, signUpSchema } from './schemas.js'

export const authRouter = Router()

authRouter.post('/signup', async (request: Request, response: Response) => {
  const parsed = signUpSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      message: 'Invalid signup payload.',
      issues: parsed.error.flatten(),
    })
  }

  const { email, fullName, password } = parsed.data
  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return response.status(409).json({
      message: 'A user with this email already exists.',
    })
  }

  const passwordHash = await hashPassword(password)

  const user = await prisma.user.create({
    data: {
      email,
      fullName,
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      createdAt: true,
    },
  })

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
  })

  return response.status(201).json({
    accessToken,
    user,
  })
})

authRouter.post('/login', async (request: Request, response: Response) => {
  const parsed = loginSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      message: 'Invalid login payload.',
      issues: parsed.error.flatten(),
    })
  }

  const { email, password } = parsed.data
  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    return response.status(401).json({
      message: 'Invalid email or password.',
    })
  }

  const passwordMatches = await verifyPassword(password, user.passwordHash)

  if (!passwordMatches) {
    return response.status(401).json({
      message: 'Invalid email or password.',
    })
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
  })

  return response.json({
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      createdAt: user.createdAt,
    },
  })
})

authRouter.get('/me', requireAuth, async (request: Request, response: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: request.auth?.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  if (!user) {
    return response.status(404).json({
      message: 'User not found.',
    })
  }

  return response.json({ user })
})
