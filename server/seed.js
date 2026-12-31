import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import { config } from './config/env.js'
import { migrate, seedDemo } from './services/setup.js'
try {
  await connectDB()
  await migrate()
  if (!process.argv.includes('--migrate') && config.demo && !config.live) await seedDemo()
  console.log('Catalog setup completed without deleting existing titles.')
} finally {
  await mongoose.disconnect()
}
