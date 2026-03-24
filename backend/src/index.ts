import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import { env } from './config.js'
import { router } from './routes.js'

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

app.get('/', (_request, response) => {
  response.json({
    message: 'SafraPlan backend is running.',
    docs: '/api/meta',
  })
})

app.use('/api', router)

app.listen(env.PORT, () => {
  console.log(`SafraPlan backend listening on port ${env.PORT}`)
})
