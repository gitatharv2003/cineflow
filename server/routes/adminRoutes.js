import express from 'express'
import { adminOnly, protect } from '../middleware/auth.js'
import Movie from '../models/Movie.js'
import User from '../models/User.js'

const router = express.Router()

router.use(protect, adminOnly)

router.get('/users', async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 })
  res.json({ users })
})

router.post('/movies', async (req, res) => {
  const movie = await Movie.create(req.body)
  res.status(201).json({ movie })
})

router.put('/movies/:id', async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' })
  }

  res.json({ movie })
})

router.delete('/movies/:id', async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id)

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' })
  }

  await User.updateMany({}, { $pull: { watchlist: movie._id } })
  res.json({ message: 'Movie deleted' })
})

export default router
