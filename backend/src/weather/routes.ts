import { Router } from 'express'
import type { Request, Response } from 'express'

import { prisma } from '../lib/prisma.js'
import { getAccessibleFarmIds } from '../lib/access.js'
import { fetchWeatherByCoordinates } from '../lib/weather.js'
import { requireAuth } from '../middleware/auth.js'

export const weatherRouter = Router()

weatherRouter.use(requireAuth)

weatherRouter.get('/current', async (request: Request, response: Response) => {
  const farmId = String(request.query.farmId ?? '')

  if (!farmId) {
    return response.status(400).json({ message: 'farmId is required.' })
  }

  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  if (!accessibleFarmIds.includes(farmId)) {
    return response.status(403).json({ message: 'You do not have access to this farm.' })
  }

  const farm = await prisma.farm.findUnique({
    where: { id: farmId },
  })

  if (!farm || farm.weatherLatitude === null || farm.weatherLongitude === null) {
    return response.status(404).json({ message: 'Farm weather coordinates are not available yet.' })
  }

  const weatherData = await fetchWeatherByCoordinates(farm.weatherLatitude, farm.weatherLongitude)

  return response.json({
    farm: {
      id: farm.id,
      name: farm.name,
      city: farm.city,
      state: farm.state,
    },
    current: weatherData.current,
    alerts: weatherData.alerts,
  })
})

weatherRouter.get('/talhoes/:talhaoId/forecast', async (request: Request, response: Response) => {
  const { talhaoId } = request.params

  const talhao = await prisma.talhao.findUnique({
    where: { id: talhaoId },
    include: { farm: true },
  })

  const accessibleFarmIds = await getAccessibleFarmIds(request.auth!.userId)

  if (!talhao || !accessibleFarmIds.includes(talhao.farmId)) {
    return response.status(404).json({ message: 'Talhao not found for this user.' })
  }

  if (talhao.centroidLatitude === null || talhao.centroidLongitude === null) {
    return response.status(404).json({ message: 'Talhao centroid is not available yet.' })
  }

  const weatherData = await fetchWeatherByCoordinates(talhao.centroidLatitude, talhao.centroidLongitude)

  return response.json({
    talhao: {
      id: talhao.id,
      name: talhao.name,
      farmId: talhao.farmId,
      farmName: talhao.farm.name,
      centroidLatitude: talhao.centroidLatitude,
      centroidLongitude: talhao.centroidLongitude,
    },
    current: weatherData.current,
    hourly: weatherData.hourly,
    alerts: weatherData.alerts,
  })
})
