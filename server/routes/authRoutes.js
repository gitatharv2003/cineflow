import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import User, { profile } from '../models/User.js'
import { Session } from '../models/records.js'
import { digest, token, signIn, signOut, protect } from '../middleware/auth.js'
import { accounts } from '../integrations/accounts.js'
import { config } from '../config/env.js'
import { fail } from '../utils/errors.js'
import { email, name, password, link, register, login } from '../validators/account.js'
const router = Router()
const limit = rateLimit({
  windowMs: 15 * 60000,
  limit: 25,
  message: { message: 'Too many attempts. Try again later.' },
})
async function sendLink(user, kind) {
  const key = token()
  const expires = Date.now() + (kind === 'verify' ? 1440 : 30) * 60000
  await User.updateOne(
    { _id: user.id },
    { [kind + 'Hash']: digest(key), [kind + 'Until']: new Date(expires) },
  )
  await accounts.send(user.email, kind, key)
}
router.get('/me', (req, res) =>
  res.json({
    user: req.user ? profile(req.user) : null,
    googleClientId: config.google,
    live: config.live,
  }),
)
router.post('/register', limit, async (req, res) => {
  const body = register.parse(req.body)
  const user = await User.create(body)
  try {
    await sendLink(user, 'verify')
  } catch {
    fail(503, 'Account created. Start Mailpit or configure SMTP, then resend verification.')
  }
  res.status(201).json({ message: 'Check your inbox to verify your email before signing in.' })
})
router.post('/login', limit, async (req, res) => {
  const body = login.parse(req.body)
  const user = await User.findOne({ email: body.email }).select('+password')
  if (!user || !(await user.matchPassword(body.password))) fail(401, 'Incorrect email or password.')
  if (!user.verified) fail(403, 'Verify your email first. You can request a new verification link.')
  await signIn(req, res, user)
  res.json({ user: profile(user) })
})
router.post('/google', limit, async (req, res) => {
  const identity = await accounts.google(z.string().min(1).max(10000).parse(req.body?.credential))
  let user = await User.findOne({ googleId: identity.googleId })
  if (!user) {
    if (await User.exists({ email: identity.email }))
      fail(409, 'Sign in with your existing password for this email.')
    user = await User.create({ ...identity, verified: true })
  }
  await signIn(req, res, user)
  res.json({ user: profile(user) })
})
for (const [path, kind] of [
  ['/resend', 'verify'],
  ['/forgot', 'reset'],
]) {
  router.post(path, limit, async (req, res) => {
    const address = email.parse(req.body?.email)
    const user = await User.findOne({
      email: address,
      suspended: { $ne: true },
      verified: kind === 'reset',
      password: { $exists: true },
    })
    if (user)
      await sendLink(user, kind).catch(() => console.warn('Email delivery failed. Check SMTP settings.'))
    res.json({ message: 'If this account is eligible, an email is on its way.' })
  })
}
router.post('/verify', limit, async (req, res) => {
  const user = await User.findOneAndUpdate(
    { verifyHash: digest(link.parse(req.body?.token)), verifyUntil: { $gt: new Date() } },
    { $set: { verified: true }, $unset: { verifyHash: 1, verifyUntil: 1 } },
  )
  if (!user) fail(400, 'Invalid or expired link.')
  res.json({ message: 'Email verified. You can sign in now.' })
})
router.post('/reset', limit, async (req, res) => {
  const hash = digest(link.parse(req.body?.token))
  const nextPassword = password.parse(req.body?.password)
  const user = await User.findOneAndUpdate(
    { resetHash: hash, resetUntil: { $gt: new Date() }, suspended: false },
    { $unset: { resetHash: 1, resetUntil: 1 } },
  )
  if (!user) fail(400, 'Invalid or expired link.')
  user.password = nextPassword
  user.authVersion++
  await user.save()
  await Session.deleteMany({ user: user.id })
  res.json({ message: 'Password updated. Sign in again.' })
})
router.post('/logout', (req, res) => signOut(req, res))
router.post('/logout-all', protect, (req, res) => signOut(req, res, true))
export const users = Router()
users.patch('/me', protect, async (req, res) => {
  req.user.name = name.parse(req.body?.name)
  await req.user.save()
  res.json({ user: profile(req.user) })
})
export default router
