import { PrismaClient } from '@prisma/client'

declare global {
  // Reuse the client during local hot reload.
  var prismaGlobal: PrismaClient | undefined
}

export const prisma =
  global.prismaGlobal ??
  new PrismaClient({
    log: ['warn', 'error'],
  })

if (process.env.NODE_ENV !== 'production') {
  global.prismaGlobal = prisma
}
