import { Router } from 'express'
import type { Request, Response } from 'express'

import { authRouter } from './auth/routes.js'
import { env } from './config.js'
import { prisma } from './lib/prisma.js'

export const router = Router()

router.use('/auth', authRouter)

router.get('/health', async (_request: Request, response: Response) => {
  await prisma.$queryRaw`SELECT 1`

  response.json({
    status: 'ok',
    service: 'safraplan-backend',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  })
})

router.get('/meta', (_request: Request, response: Response) => {
  response.json({
    name: 'SafraPlan API',
    version: '0.1.0',
    focus: 'Brazil-focused crop planning and precision farming',
  })
})
