import express from 'express'
import { protect } from '../middleware/auth.js'
import Movie from '../models/Movie.js'
import User from '../models/User.js'

const router = express.Router()

router.use(protect)

router.get('/', async (req, res) => {
  const user = await User.findById(req.user._id).populate('watchlist')
  res.json({ watchlist: user.watchlist })
})

router.post('/:movieId', async (req, res) => {
  const movie = await Movie.findById(req.params.movieId)

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' })
  }

  const user = await User.findById(req.user._id)
  const exists = user.watchlist.some((id) => id.toString() === movie._id.toString())

  if (!exists) {
    user.watchlist.push(movie._id)
    await user.save()
  }

  await user.populate('watchlist')
  res.json({ watchlist: user.watchlist })
})

router.delete('/:movieId', async (req, res) => {
  const user = await User.findById(req.user._id)
  user.watchlist = user.watchlist.filter((id) => id.toString() !== req.params.movieId)
  await user.save()
  await user.populate('watchlist')
  res.json({ watchlist: user.watchlist })
})

export default router
