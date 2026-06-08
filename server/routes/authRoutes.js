import express from 'express'
import { protect } from '../middleware/auth.js'
import User from '../models/User.js'
import { cleanUser, createToken } from '../utils/token.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' })
  }

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    return res.status(409).json({ message: 'Email already registered' })
  }

  const user = await User.create({ name, email, password })

  res.status(201).json({
    user: cleanUser(user),
    token: createToken(user),
  })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const user = await User.findOne({ email })
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  res.json({
    user: cleanUser(user),
    token: createToken(user),
  })
})

router.get('/me', protect, (req, res) => {
  res.json({ user: cleanUser(req.user) })
})

export default router
