import { Router } from 'express'
import type { Request, Response } from 'express'

export const locationsRouter = Router()

locationsRouter.get('/states', async (_request: Request, response: Response) => {
  const apiResponse = await fetch(
    'https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome',
  )

  if (!apiResponse.ok) {
    return response.status(502).json({ message: 'Failed to load states from IBGE.' })
  }

  const data = (await apiResponse.json()) as Array<{ id: number; nome: string; sigla: string }>

  return response.json({
    states: data.map((state) => ({
      id: state.id,
      name: state.nome,
      code: state.sigla,
    })),
  })
})

locationsRouter.get('/states/:stateCode/cities', async (request: Request, response: Response) => {
  const { stateCode } = request.params
  const apiResponse = await fetch(
    `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${stateCode}/municipios?orderBy=nome`,
  )

  if (!apiResponse.ok) {
    return response.status(502).json({ message: 'Failed to load cities from IBGE.' })
  }

  const data = (await apiResponse.json()) as Array<{ id: number; nome: string }>

  return response.json({
    cities: data.map((city) => ({
      id: city.id,
      name: city.nome,
    })),
  })
})
