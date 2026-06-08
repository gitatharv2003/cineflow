import express from 'express'
import Movie from '../models/Movie.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const { search = '', genre = 'All' } = req.query
  const filter = {}

  if (genre && genre !== 'All') {
    filter.genre = genre
  }

  if (search) {
    filter.title = { $regex: search, $options: 'i' }
  }

  const movies = await Movie.find(filter).sort({ createdAt: 1 })
  res.json({ movies })
})

router.get('/:id', async (req, res) => {
  const movie = await Movie.findById(req.params.id)

  if (!movie) {
    return res.status(404).json({ message: 'Movie not found' })
  }

  res.json({ movie })
})

export default router
