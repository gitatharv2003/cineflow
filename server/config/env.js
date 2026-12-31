import dotenv from 'dotenv'
dotenv.config({ quiet: true })
const env = process.env
export const config = {
  mongo: env.MONGO_URI || 'mongodb://127.0.0.1:27017/cineflow',
  port: Number(env.PORT || 5000),
  url: new URL(env.CLIENT_URL || 'http://localhost:5173').origin,
  local: env.NODE_ENV !== 'production',
  google: env.GOOGLE_CLIENT_ID || '',
  live: env.TMDB_COMMERCIAL_APPROVED === 'true' && Boolean(env.TMDB_READ_TOKEN),
  demo: env.DEMO_CATALOG !== 'false' && env.NODE_ENV !== 'production',
  provision: env.LOCAL_ADMIN !== 'false' && env.NODE_ENV !== 'production' && env.NODE_ENV !== 'test',
}
