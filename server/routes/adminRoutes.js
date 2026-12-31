import { Router } from 'express'
import { z } from 'zod'
import { protect, adminOnly, revoke } from '../middleware/auth.js'
import User, { profile } from '../models/User.js'
import Movie from '../models/Movie.js'
import { Collection, SyncLog, Audit } from '../models/records.js'
import { config } from '../config/env.js'
import { movieId } from '../validators/account.js'
import { fields, update, row } from '../validators/movie.js'
import { report } from '../controllers/report.js'
import { rows, pageParams, textMatch, search } from '../services/catalog.js'
import { importMovie, startSync } from '../jobs/sync.js'
import { fail } from '../utils/errors.js'
const router = Router()
router.use(protect, adminOnly)
function audit(req, action, target) {
  return Audit.create({ actor: req.user.email, action, target })
}
router.get('/overview', report)
router.get('/users', async (req, res) => {
  const { page, search } = pageParams.parse(req.query)
  const q = textMatch(search)
  const filter = { $or: [{ name: q }, { email: q }] }
  const users = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * 24)
    .limit(24)
  res.json({ users: users.map(profile), total: await User.countDocuments(filter), page })
})
router.patch('/users/:id', async (req, res) => {
  const suspended = z.boolean().parse(req.body?.suspended)
  const u = await User.findOneAndUpdate(
    { _id: movieId.parse(req.params.id), role: 'user' },
    { $set: { suspended } },
    { returnDocument: 'after' },
  )
  if (!u) fail(404, 'Regular account not found.')
  if (suspended) await revoke(u)
  await audit(req, suspended ? 'Suspended' : 'Reactivated', u.email)
  res.json({ user: profile(u) })
})
router.get('/movies', async (req, res) => res.json(await search(req.query, true)))
router.post('/movies', async (req, res) => {
  const data = fields.parse(req.body)
  const movie = await Movie.create({ ...data, genre: data.genres[0] })
  await audit(req, 'Created', movie.title)
  res.status(201).json({ movie })
})
router.post('/movies/import', async (req, res) => {
  const id = z.number().int().positive().parse(req.body?.tmdbId)
  const { movie } = await importMovie(id)
  await audit(req, 'Imported', movie.title)
  res.json({ movie })
})
router.patch('/movies/:id', async (req, res) => {
  const changes = update.parse(req.body)
  if (changes.genres) changes.genre = changes.genres[0]
  const keys = Object.keys(changes).filter((k) => k !== 'hidden')
  const movie = await Movie.findByIdAndUpdate(
    movieId.parse(req.params.id),
    { $set: changes, $addToSet: { overrides: { $each: keys } } },
    { returnDocument: 'after', runValidators: true },
  )
  if (!movie) fail(404, 'Movie not found.')
  await audit(
    req,
    changes.hidden === undefined ? 'Edited' : changes.hidden ? 'Hid' : 'Restored',
    movie.title,
  )
  res.json({ movie })
})
router.get('/collections', async (_req, res) => res.json({ rows: await rows(true) }))
router.put('/collections/:key', async (req, res) => {
  const key = z
    .string()
    .regex(/^[a-z0-9-]{1,50}$/)
    .parse(req.params.key)
  const data = row.parse(req.body)
  if ((await Movie.countDocuments({ _id: { $in: data.items } })) !== data.items.length)
    fail(400, 'Choose distinct movies from the catalog.')
  const record = await Collection.findOneAndUpdate(
    { key },
    { $set: data },
    { upsert: true, returnDocument: 'after' },
  )
  await audit(req, 'Updated collection', data.title)
  res.json({ row: record })
})
router.get('/sync', async (_req, res) =>
  res.json({ live: config.live, logs: await SyncLog.find().sort({ createdAt: -1 }).limit(30) }),
)
router.post('/sync', async (req, res) => {
  const log = await startSync('admin')
  await audit(req, 'Started sync', log.id)
  res.status(202).json({ log })
})
router.get('/audit', async (req, res) => {
  const { page } = pageParams.parse(req.query)
  res.json({
    entries: await Audit.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * 24)
      .limit(24),
    total: await Audit.countDocuments(),
    page,
  })
})
export default router
