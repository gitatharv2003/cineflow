import nodemailer from 'nodemailer'
import { OAuth2Client } from 'google-auth-library'
import { config } from '../config/env.js'
import { fail } from '../utils/errors.js'
export const accounts = {
  async google(credential) {
    if (!config.google) fail(503, 'Google sign-in is not configured.')
    try {
      const ticket = await new OAuth2Client(config.google).verifyIdToken({
        idToken: credential,
        audience: config.google,
      })
      const { sub, email, email_verified, name } = ticket.getPayload()
      if (!sub || !email || !email_verified) throw new Error()
      return { googleId: sub, email: email.toLowerCase(), name: name || email.split('@')[0] }
    } catch {
      fail(401, 'Google sign-in could not be verified.')
    }
  },
  async send(email, kind, token) {
    const env = process.env
    const port = Number(env.SMTP_PORT || 1025)
    const transport = nodemailer.createTransport({
      host: env.SMTP_HOST || '127.0.0.1',
      port,
      secure: port === 465,
      connectionTimeout: 5000,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
    const action = kind === 'verify' ? 'Verify your email' : 'Reset your password'
    const url = config.url + '/' + kind + '#' + token
    await transport.sendMail({
      from: env.MAIL_FROM || 'CineFlow <accounts@cineflow.local>',
      to: email,
      subject: action + ' · CineFlow',
      text:
        action +
        ' by opening this link in your browser.\n\n' +
        url +
        '\n\nIf you did not request this, ignore this email.',
    })
  },
}
