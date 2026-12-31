import { movies, offlineRows } from './movies.js'

const facets = {
  genres: [...new Set(movies.flatMap((m) => m.genres))],
  languages: [...new Set(movies.map((m) => m.language))],
  years: [...new Set(movies.map((m) => m.year))].sort((a, b) => b - a),
}

export function catalogData(path) {
  const [route, query] = path.split('?')
  if (route === '/movies/home') return { rows: offlineRows }
  if (route !== '/movies/search') {
    const movie = movies.find((m) => route === '/movies/' + m.id)
    return movie ? { movie } : undefined
  }

  const q = new URLSearchParams(query)
  const term = (q.get('search') || '').trim().toLowerCase()
  const results = movies.filter(
    (m) =>
      m.title.toLowerCase().includes(term) &&
      (!q.get('genre') || m.genres.includes(q.get('genre'))) &&
      (!q.get('language') || m.language === q.get('language')) &&
      (!q.get('year') || m.year === Number(q.get('year'))) &&
      (!q.get('rating') || m.rating >= Number(q.get('rating'))),
  )
  const page = Math.max(1, Math.floor(Number(q.get('page'))) || 1)
  results.sort((a, b) => b.year - a.year)
  return {
    ...facets,
    movies: results.slice((page - 1) * 24, page * 24),
    total: results.length,
    page,
  }
}
