import cors from 'cors'
import express from 'express'
import type { NextFunction, Request, Response } from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import { env } from './config.js'
import { router } from './routes.js'

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

app.get('/', (_request: Request, response: Response) => {
  response.json({
    message: 'SafraPlan backend is running.',
    docs: '/api/meta',
  })
})

app.use('/api', router)

app.use(
  (
    error: unknown,
    _request: Request,
    response: Response,
    _next: NextFunction,
  ) => {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      return response.status(400).json({
        message: 'Database request failed.',
        code: String(error.code),
      })
    }

    console.error(error)

    return response.status(500).json({
      message: 'Internal server error.',
    })
  },
)

app.listen(env.PORT, () => {
  console.log(`SafraPlan backend listening on port ${env.PORT}`)
})
