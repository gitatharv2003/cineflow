import { z } from 'zod'
export const name = z.string().trim().min(1).max(60)
export const email = z.string().trim().max(254).toLowerCase().pipe(z.email())
export const password = z
  .string()
  .min(8)
  .refine((v) => Buffer.byteLength(v) <= 72, 'Use 72 bytes or fewer.')
export const link = z.string().regex(/^[a-f0-9]{64}$/, 'Invalid link.')
export const register = z.object({ name, email, password }).strict()
export const login = z.object({ email, password: z.string().min(1).max(256) })
export const movieId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID.')
