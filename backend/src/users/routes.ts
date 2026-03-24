import { Router } from 'express'
import type { Request, Response } from 'express'

import { prisma } from '../lib/prisma.js'
import { hashPassword } from '../lib/password.js'
import { requireAuth } from '../middleware/auth.js'
import { createManagedUserSchema } from './schemas.js'

export const usersRouter = Router()

usersRouter.use(requireAuth)

usersRouter.get('/', async (request: Request, response: Response) => {
  const users = await prisma.user.findMany({
    where: {
      OR: [{ id: request.auth!.userId }, { createdById: request.auth!.userId }],
    },
    include: {
      farmAccesses: {
        include: {
          farm: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  return response.json({
    users: users.map((user: {
      id: string
      email: string
      fullName: string | null
      role: 'ADMIN' | 'MANAGER' | 'VIEWER'
      createdAt: Date
      farmAccesses: Array<{ farm: { id: string; name: string } }>
    }) => ({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      createdAt: user.createdAt,
      accessibleFarms: user.farmAccesses.map((access: { farm: { id: string; name: string } }) => access.farm),
    })),
  })
})

usersRouter.post('/', async (request: Request, response: Response) => {
  const parsed = createManagedUserSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      message: 'Invalid user payload.',
      issues: parsed.error.flatten(),
    })
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  })

  if (existingUser) {
    return response.status(409).json({ message: 'A user with this email already exists.' })
  }

  const passwordHash = await hashPassword(parsed.data.password)

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      role: parsed.data.role,
      passwordHash,
      createdById: request.auth!.userId,
      farmAccesses: {
        create: parsed.data.accessibleFarmIds.map((farmId) => ({
          farmId,
        })),
      },
    },
    include: {
      farmAccesses: {
        include: {
          farm: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  })

  return response.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      createdAt: user.createdAt,
      accessibleFarms: user.farmAccesses.map((access: { farm: { id: string; name: string } }) => access.farm),
    },
  })
})
