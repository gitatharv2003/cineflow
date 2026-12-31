import { z } from 'zod'
import { config } from '../config/env.js'
import Movie, { visible } from '../models/Movie.js'
import { Collection } from '../models/records.js'
import { tmdb } from '../integrations/tmdb.js'
import { fail } from '../utils/errors.js'
export const pageParams = z.object({
  page: z.coerce.number().int().min(1).max(500).default(1),
  search: z.string().trim().max(100).default(''),
  genre: z.string().max(60).optional(),
  language: z.string().max(8).optional(),
  year: z.coerce.number().int().min(1880).max(2200).optional(),
  rating: z.coerce.number().min(0).max(10).optional(),
})
export function textMatch(term) {
  return new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
}
export async function catalog(query, admin = false) {
  const { page, search, genre, year, language, rating } = pageParams.parse(query)
  const filter = admin ? {} : { ...visible }
  if (search) filter.title = textMatch(search)
  if (genre) filter.genres = genre
  if (year) filter.year = year
  if (language) filter.language = language
  if (rating) filter.rating = { $gte: rating }
  const [movies, total, genres, languages, years] = await Promise.all([
    Movie.find(filter)
      .sort({ year: -1, popularity: -1, _id: 1 })
      .skip((page - 1) * 24)
      .limit(24),
    Movie.countDocuments(filter),
    Movie.distinct('genres', admin ? {} : visible),
    Movie.distinct('language', admin ? {} : visible),
    Movie.distinct('year', admin ? {} : visible),
  ])
  return { movies, total, page, genres, languages, years: years.sort((a, b) => b - a) }
}
export async function search(query, admin = false) {
  const local = await catalog(query, admin)
  const { search, page, genre, year, language, rating } = pageParams.parse(query)
  if (!config.live || search.length < 2 || genre || year || language || rating) return local
  try {
    const result = await tmdb.list('search/movie', { query: search, page })
    const existing = await Movie.distinct('tmdbId', { tmdbId: { $in: result.results.map((m) => m.id) } })
    local.remote = result.results
      .filter((m) => !existing.includes(m.id))
      .map((m) => ({
        id: 'tmdb-' + m.id,
        tmdbId: m.id,
        title: m.title,
        year: +m.release_date.slice(0, 4),
        language: m.original_language,
        poster: m.poster_path ? 'https://image.tmdb.org/t/p/w500' + m.poster_path : '',
      }))
    local.more = page < result.total_pages
  } catch {
    local.warning = 'Live search unavailable. Showing saved catalog results.'
  }
  return local
}
export async function getMovie(id) {
  if (/^tmdb-\d{1,10}$/.test(id) && config.live) {
    const remoteId = Number(id.slice(5))
    const match = await Movie.findOne({ tmdbId: remoteId })
    if (match?.hidden) fail(404, 'Movie unavailable.')
    if (match) return match
    return { ...(await tmdb.details(remoteId)), id }
  }
  if (!/^[a-f0-9]{24}$/i.test(id)) fail(404, 'Movie unavailable.')
  const movie = await Movie.findOne({ _id: id, ...visible })
  if (!movie) fail(404, 'Movie unavailable.')
  return movie
}
export async function rows(admin = false) {
  const data = await Collection.find(admin ? {} : { enabled: true })
    .sort({ position: 1, key: 1 })
    .populate({ path: 'items', match: admin ? {} : visible })
  return data
    .filter((r) => admin || r.items.length)
    .map((r) => ({
      key: r.key,
      title: r.title,
      items: r.items,
      position: r.position,
      manual: r.manual,
      enabled: r.enabled,
    }))
}
