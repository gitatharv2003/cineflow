import { Router } from 'express'
import { z } from 'zod'
import { protect } from '../middleware/auth.js'
import { Watchlist, History, Activity } from '../models/records.js'
import Movie, { visible } from '../models/Movie.js'
import { getMovie, catalog, rows, search } from '../services/catalog.js'
import { fail } from '../utils/errors.js'
import { movieId } from '../validators/account.js'
const router = Router()
router.get('/', async (req, res) => res.json(await catalog(req.query)))
router.get('/search', async (req, res) => res.json(await search(req.query)))
router.get('/home', async (_req, res) => {
  const collections = await rows()
  if (!collections.some((r) => r.key !== 'hero')) {
    const items = await Movie.find(visible).sort({ createdAt: -1 }).limit(20)
    if (items.length) collections.push({ key: 'library', title: 'In the library', items })
  }
  res.json({ rows: collections })
})
router.get('/:id', async (req, res) => res.json({ movie: await getMovie(req.params.id) }))
async function forLibrary(id) {
  const item = await getMovie(id)
  if (item._id) return item
  const data = { ...item }
  delete data.id
  const movie = await Movie.findOneAndUpdate(
    { tmdbId: item.tmdbId },
    { $setOnInsert: data },
    { returnDocument: 'after', upsert: true },
  )
  if (movie.hidden) fail(404, 'Movie unavailable.')
  return movie
}
router.post('/:id/activity', async (req, res) => {
  const kind = z.enum(['view', 'trailer']).parse(req.body?.kind)
  if (!req.user && req.params.id.startsWith('tmdb-')) return res.json({ ok: true })
  const item = await forLibrary(req.params.id)
  const key = { user: req.user?.id, movie: item.id }
  if (req.user) await History.updateOne(key, { $set: key }, { upsert: true })
  await Activity.create({ movie: item.id, kind, genres: item.genres })
  res.json({ ok: true, id: item.id })
})
export const library = Router()
library.use(protect)
async function list(Model, req) {
  const entries = await Model.find({ user: req.user.id })
    .sort({ updatedAt: -1 })
    .limit(Model === History ? 100 : 0)
    .populate({ path: 'movie', match: visible })
  return entries.map((e) => e.movie).filter(Boolean)
}
library.get('/history', async (req, res) => res.json({ movies: await list(History, req) }))
library.delete('/history', async (req, res) => {
  await History.deleteMany({ user: req.user.id })
  res.json({ movies: [] })
})
library.get('/watchlist', async (req, res) => res.json({ movies: await list(Watchlist, req) }))
library.post('/watchlist/:id', async (req, res) => {
  const item = await forLibrary(req.params.id)
  const key = { user: req.user.id, movie: item.id }
  await Watchlist.updateOne(key, { $setOnInsert: key }, { upsert: true })
  res.json({ movies: await list(Watchlist, req) })
})
library.delete('/watchlist/:id', async (req, res) => {
  await Watchlist.deleteOne({ user: req.user.id, movie: movieId.parse(req.params.id) })
  res.json({ movies: await list(Watchlist, req) })
})
export default router
