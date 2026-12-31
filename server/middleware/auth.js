import { createHash, randomBytes } from 'node:crypto'
import { Session } from '../models/records.js'
import { fail } from '../utils/errors.js'
import { config } from '../config/env.js'
export const token = () => randomBytes(32).toString('hex')
export const digest = (value) => createHash('sha256').update(value).digest('hex')
const options = { httpOnly: true, sameSite: 'lax', secure: !config.local, path: '/api' }
const duration = 7 * 24 * 60 * 60 * 1000
export function csrf(req, res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin')
    const trusted = [
      config.url,
      ...(config.local
        ? ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173']
        : []),
    ]
    if ((origin && !trusted.includes(origin)) || req.get('X-CineFlow') !== '1')
      fail(403, 'Request origin not allowed.')
  }
  next()
}
export async function identify(req, _res, next) {
  const key = req.headers.cookie?.match(/(?:^|;\s*)cineflow=([a-f0-9]{64})(?:;|$)/)?.[1]
  if (key) {
    const session = await Session.findOne({ _id: digest(key), expires: { $gt: new Date() } }).populate(
      'user',
    )
    if (session?.user && session.authVersion === session.user.authVersion && !session.user.suspended) {
      req.user = session.user
      req.sessionId = session.id
    }
  }
  next()
}
export function protect(req, _res, next) {
  if (!req.user) fail(401, 'Sign in to continue.')
  next()
}
export function adminOnly(req, _res, next) {
  if (req.user?.role !== 'admin') fail(403, 'Admin access required.')
  next()
}
export async function signIn(req, res, user) {
  if (user.suspended) fail(403, 'This account is suspended.')
  if (req.sessionId) await Session.deleteOne({ _id: req.sessionId })
  const key = token()
  await Session.create({
    _id: digest(key),
    user: user.id,
    authVersion: user.authVersion,
    expires: new Date(Date.now() + duration),
  })
  user.lastLogin = new Date()
  await user.constructor.updateOne({ _id: user.id }, { $set: { lastLogin: user.lastLogin } })
  res.cookie('cineflow', key, { ...options, maxAge: duration })
}
export async function revoke(user) {
  await user.constructor.updateOne({ _id: user.id }, { $inc: { authVersion: 1 } })
  await Session.deleteMany({ user: user.id })
}
export async function signOut(req, res, all = false) {
  if (all) await revoke(req.user)
  else if (req.sessionId) await Session.deleteOne({ _id: req.sessionId })
  res.clearCookie('cineflow', options)
  res.json({ ok: true })
}
