import { prisma } from './prisma.js'

export async function getAccessibleFarmIds(userId: string) {
  const [ownedFarms, sharedAccesses] = await Promise.all([
    prisma.farm.findMany({
      where: { ownerId: userId },
      select: { id: true },
    }),
    prisma.userFarmAccess.findMany({
      where: { userId },
      select: { farmId: true },
    }),
  ])

  return [
    ...new Set([
      ...ownedFarms.map((farm: { id: string }) => farm.id),
      ...sharedAccesses.map((access: { farmId: string }) => access.farmId),
    ]),
  ]
}
