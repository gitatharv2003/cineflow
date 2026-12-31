import { z } from 'zod'
import { movieId } from './account.js'
const short = z.string().trim().min(1).max(150)
const image = z
  .string()
  .trim()
  .max(1500)
  .refine(
    (v) => !v || /^https:\/\/[^/]+\//.test(v) || /^\/cinema\/[\w.-]+$/.test(v),
    'Use a full HTTPS image URL',
  )
export const fields = z
  .object({
    title: short,
    year: z.number().int().min(1880).max(2200),
    language: z.string().regex(/^[a-z]{2}$/),
    genres: z.array(short).min(1).max(12),
    cast: z.array(short).max(20),
    poster: image,
    backdrop: image,
    runtime: z.string().trim().max(32),
    rating: z.number().min(0).max(10).nullable(),
    description: z.string().trim().max(4000),
    trailerUrl: z
      .string()
      .regex(/^$|^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}$/, 'Use a YouTube trailer link'),
  })
  .strict()
export const update = fields.partial().extend({ hidden: z.boolean().optional() }).strict()
export const row = z
  .object({
    title: short,
    items: z.array(movieId).min(1).max(40),
    position: z.number().int().min(0).max(100),
    enabled: z.boolean(),
    manual: z.boolean(),
  })
  .strict()
