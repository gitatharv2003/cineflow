import jwt from 'jsonwebtoken'

export function createToken(user) {
  return jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: '7d',
  })
}

export function cleanUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  }
}
