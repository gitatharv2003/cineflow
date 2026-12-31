import { ZodError } from 'zod'
export function fail(status, message) {
  throw Object.assign(new Error(message), { status, public: true })
}
export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError)
    return res
      .status(400)
      .json({
        message: error.issues
          .map((x) => [x.path.join('.'), x.message].filter(Boolean).join(' '))
          .join(', '),
      })
  if (error.code === 11000) return res.status(409).json({ message: 'This record already exists.' })
  if (
    error.name === 'CastError' ||
    error.name === 'ValidationError' ||
    error.type === 'entity.parse.failed'
  )
    return res.status(400).json({ message: 'Invalid request.' })
  if (error.public) return res.status(error.status).json({ message: error.message })
  if (error.status === 413) return res.status(413).json({ message: 'Request too large.' })
  console.error('Request failed', error.name, error.code)
  res.status(500).json({ message: 'Unexpected server error. Please try again.' })
}
