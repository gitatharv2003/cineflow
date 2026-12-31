import { app } from './app.js'
import { config } from './config/env.js'
import { connectDB } from './config/db.js'
import { migrate, provisionAdmin, seedDemo } from './services/setup.js'
import { schedule } from './jobs/sync.js'
import Movie from './models/Movie.js'
try {
  await connectDB()
  await migrate()
  if (config.demo && !config.live && !(await Movie.exists({}))) await seedDemo()
  await provisionAdmin()
  await schedule()
  app.listen(config.port, '127.0.0.1', () =>
    console.log('CineFlow API listening at http://127.0.0.1:' + config.port),
  )
} catch (e) {
  console.error('Startup failed', e.name, e.code, e.message?.split('\n')[0])
  process.exit(1)
}
