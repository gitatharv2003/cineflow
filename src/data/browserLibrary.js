import { movies } from './movies.js'

// Trailer URLs stay stable when the bundled catalog is reordered.
const byTrailer = new Map(movies.map((movie) => [movie.trailerUrl, movie]))
const prefix = 'cineflow.demo.v1.'

export function readList(name) {
  try {
    const keys = JSON.parse(localStorage.getItem(prefix + name))
    if (Array.isArray(keys)) {
      return [...new Set(keys)].map((key) => byTrailer.get(key)).filter(Boolean)
    }
  } catch {
    // Blocked storage and invalid saved values should never prevent browsing.
  }
  return []
}

export function writeList(name, items) {
  if (!items.length) localStorage.removeItem(prefix + name)
  else localStorage.setItem(prefix + name, JSON.stringify(items.map((movie) => movie.trailerUrl)))
}

export function recentlyViewed(items, movie) {
  if (items[0]?.id === movie.id) return items
  return [movie, ...items.filter((item) => item.id !== movie.id)]
}
