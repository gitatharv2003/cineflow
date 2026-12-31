import express from 'express'
import mongoose from 'mongoose'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import swagger from 'swagger-ui-express'
import { config } from './config/env.js'
import { errorHandler } from './utils/errors.js'
import { csrf, identify } from './middleware/auth.js'
import auth, { users } from './routes/authRoutes.js'
import movies, { library } from './routes/movieRoutes.js'
import admin from './routes/adminRoutes.js'
import { spec } from './openapi.js'
export const app = express()
app.use(
  helmet({
    contentSecurityPolicy: config.local ? false : undefined,
    strictTransportSecurity: !config.local,
  }),
)
app.use(express.json({ limit: '64kb' }))
app.get('/api/health', (_req, res) => {
  const ok = mongoose.connection.readyState === 1
  res
    .status(ok ? 200 : 503)
    .json({ status: ok ? 'ok' : 'offline', database: ok ? 'connected' : 'disconnected' })
})
if (config.local) {
  app.get('/api/openapi.json', (_req, res) => res.json(spec))
  app.use('/api/docs', swagger.serve, swagger.setup(spec))
}
app.use(
  '/api/v1',
  rateLimit({ windowMs: 60000, limit: 300, message: { message: 'Please slow down.' } }),
  csrf,
  identify,
  (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  },
)
app.use('/api/v1/auth', auth)
app.use('/api/v1/users', users)
app.use('/api/v1/movies', movies)
app.use('/api/v1/admin', admin)
app.use('/api/v1', library)
app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use(errorHandler)
