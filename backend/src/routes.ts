import { Router } from 'express'

import { env } from './config.js'
import { prisma } from './lib/prisma.js'

export const router = Router()

router.get('/health', async (_request, response) => {
  await prisma.$queryRaw`SELECT 1`

  response.json({
    status: 'ok',
    service: 'safraplan-backend',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  })
})

router.get('/meta', (_request, response) => {
  response.json({
    name: 'SafraPlan API',
    version: '0.1.0',
    focus: 'Brazil-focused crop planning and precision farming',
  })
})
