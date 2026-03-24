import { Router } from 'express'
import type { Request, Response } from 'express'

import { getAccessibleFarmIds } from '../lib/access.js'
import { calculatePolygonMetrics } from '../lib/geospatial.js'
import { prisma } from '../lib/prisma.js'
import { fetchWeatherByCoordinates } from '../lib/weather.js'
import { requireAuth } from '../middleware/auth.js'
import { createFarmSchema, createTalhaoSchema, updateFarmSchema, updateTalhaoSchema } from './schemas.js'

export const farmsRouter = Router()

farmsRouter.use(requireAuth)

farmsRouter.get('/', async (request: Request, response: Response) => {
  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  const farms = await prisma.farm.findMany({
    where: {
      id: {
        in: accessibleFarmIds,
      },
    },
    include: {
      talhoes: {
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  return response.json({ farms })
})

farmsRouter.post('/', async (request: Request, response: Response) => {
  const parsed = createFarmSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      message: 'Invalid farm payload.',
      issues: parsed.error.flatten(),
    })
  }

  const geocodingResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(parsed.data.city)}&count=1&language=pt&format=json&countryCode=BR`,
  )
  const geocodingData = geocodingResponse.ok ? await geocodingResponse.json() : null
  const geocodingResult = geocodingData?.results?.[0]

  const farm = await prisma.farm.create({
    data: {
      ...parsed.data,
      ownerId: request.auth!.userId,
      weatherLatitude: geocodingResult?.latitude,
      weatherLongitude: geocodingResult?.longitude,
    },
  })

  return response.status(201).json({ farm })
})

farmsRouter.put('/:farmId', async (request: Request, response: Response) => {
  const { farmId } = request.params
  const parsed = updateFarmSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      message: 'Invalid farm update payload.',
      issues: parsed.error.flatten(),
    })
  }

  const farm = await prisma.farm.findFirst({
    where: {
      id: farmId,
      ownerId: request.auth!.userId,
    },
  })

  if (!farm) {
    return response.status(404).json({ message: 'Farm not found for this user.' })
  }

  let coordinatesUpdate: { weatherLatitude?: number; weatherLongitude?: number } = {}

  if (parsed.data.city) {
    const geocodingResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(parsed.data.city)}&count=1&language=pt&format=json&countryCode=BR`,
    )
    const geocodingData = geocodingResponse.ok ? await geocodingResponse.json() : null
    const geocodingResult = geocodingData?.results?.[0]
    coordinatesUpdate = {
      weatherLatitude: geocodingResult?.latitude,
      weatherLongitude: geocodingResult?.longitude,
    }
  }

  const updatedFarm = await prisma.farm.update({
    where: { id: farmId },
    data: {
      ...parsed.data,
      ...coordinatesUpdate,
    },
  })

  return response.json({ farm: updatedFarm })
})

farmsRouter.delete('/:farmId', async (request: Request, response: Response) => {
  const { farmId } = request.params

  const farm = await prisma.farm.findFirst({
    where: {
      id: farmId,
      ownerId: request.auth!.userId,
    },
  })

  if (!farm) {
    return response.status(404).json({ message: 'Farm not found for this user.' })
  }

  await prisma.farm.delete({
    where: { id: farmId },
  })

  return response.status(204).send()
})

farmsRouter.post('/talhoes', async (request: Request, response: Response) => {
  const parsed = createTalhaoSchema.safeParse(request.body)

  if (!parsed.success) {
    const flattened = parsed.error.flatten()
    const firstFieldIssue = Object.values(flattened.fieldErrors).flat()[0]
    const firstFormIssue = flattened.formErrors[0]
    const details = firstFieldIssue ?? firstFormIssue ?? 'Payload validation failed.'
    console.warn('Invalid talhao payload:', flattened)
    return response.status(400).json({
      message: `Invalid talhao payload: ${details}`,
      issues: flattened,
    })
  }

  const farm = await prisma.farm.findFirst({
    where: {
      id: parsed.data.farmId,
    },
  })

  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  if (!farm || !accessibleFarmIds.includes(farm.id)) {
    return response.status(404).json({
      message: 'Farm not found for this user.',
    })
  }

  const metrics = await calculatePolygonMetrics(parsed.data.geoJson)

  const talhao = await prisma.talhao.create({
    data: {
      farmId: parsed.data.farmId,
      name: parsed.data.name,
      colorHex: parsed.data.colorHex,
      cropType: parsed.data.cropType,
      variety: parsed.data.variety,
      plantingDate: parsed.data.plantingDate ? new Date(parsed.data.plantingDate) : undefined,
      expectedHarvestStart: parsed.data.expectedHarvestStart
        ? new Date(parsed.data.expectedHarvestStart)
        : undefined,
      expectedHarvestEnd: parsed.data.expectedHarvestEnd
        ? new Date(parsed.data.expectedHarvestEnd)
        : undefined,
      soilType: parsed.data.soilType,
      historicalYield: parsed.data.historicalYield,
      areaHectares: metrics.area_hectares,
      centroidLatitude: metrics.centroid_latitude,
      centroidLongitude: metrics.centroid_longitude,
      geoJson: parsed.data.geoJson,
    },
  })

  return response.status(201).json({ talhao })
})

farmsRouter.put('/talhoes/:talhaoId', async (request: Request, response: Response) => {
  const { talhaoId } = request.params
  const parsed = updateTalhaoSchema.safeParse(request.body)

  if (!parsed.success) {
    return response.status(400).json({
      message: 'Invalid talhao update payload.',
      issues: parsed.error.flatten(),
    })
  }

  const talhao = await prisma.talhao.findUnique({
    where: { id: talhaoId },
    include: { farm: true },
  })

  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  if (!talhao || !accessibleFarmIds.includes(talhao.farmId)) {
    return response.status(404).json({ message: 'Talhao not found for this user.' })
  }

  const metrics = parsed.data.geoJson
    ? await calculatePolygonMetrics(parsed.data.geoJson)
    : null

  const updatedTalhao = await prisma.talhao.update({
    where: { id: talhaoId },
    data: {
      ...parsed.data,
      plantingDate: parsed.data.plantingDate ? new Date(parsed.data.plantingDate) : undefined,
      expectedHarvestStart: parsed.data.expectedHarvestStart
        ? new Date(parsed.data.expectedHarvestStart)
        : undefined,
      expectedHarvestEnd: parsed.data.expectedHarvestEnd
        ? new Date(parsed.data.expectedHarvestEnd)
        : undefined,
      areaHectares: metrics?.area_hectares,
      centroidLatitude: metrics?.centroid_latitude,
      centroidLongitude: metrics?.centroid_longitude,
    },
  })

  return response.json({ talhao: updatedTalhao })
})

farmsRouter.delete('/talhoes/:talhaoId', async (request: Request, response: Response) => {
  const { talhaoId } = request.params

  const talhao = await prisma.talhao.findUnique({
    where: { id: talhaoId },
  })

  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  if (!talhao || !accessibleFarmIds.includes(talhao.farmId)) {
    return response.status(404).json({ message: 'Talhao not found for this user.' })
  }

  await prisma.talhao.delete({
    where: { id: talhaoId },
  })

  return response.status(204).send()
})

farmsRouter.get('/:farmId/dashboard', async (request: Request, response: Response) => {
  const { farmId } = request.params
  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  if (!accessibleFarmIds.includes(farmId)) {
    return response.status(403).json({ message: 'You do not have access to this farm.' })
  }

  const farm = await prisma.farm.findUnique({
    where: { id: farmId },
    include: {
      talhoes: {
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  })

  if (!farm) {
    return response.status(404).json({ message: 'Farm not found.' })
  }

  const aggregate = await prisma.talhao.aggregate({
    where: { farmId },
    _sum: { areaHectares: true },
  })

  const alertsByTalhao = await Promise.all(
    farm.talhoes.map(async (talhao: (typeof farm.talhoes)[number]) => {
      if (talhao.centroidLatitude === null || talhao.centroidLongitude === null) {
        return {
          talhaoId: talhao.id,
          talhaoName: talhao.name,
          alerts: [],
        }
      }

      const forecast = await fetchWeatherByCoordinates(talhao.centroidLatitude, talhao.centroidLongitude)

      return {
        talhaoId: talhao.id,
        talhaoName: talhao.name,
        alerts: forecast.alerts,
      }
    }),
  )

  return response.json({
    farm: {
      id: farm.id,
      name: farm.name,
      city: farm.city,
      state: farm.state,
    },
    totalAreaHectares: Number(aggregate._sum.areaHectares ?? 0),
    activeAlerts: alertsByTalhao,
  })
})
