import { useEffect, useState } from 'react'
import { movies, offlineRows } from '../data/movies'
export async function api(path, method = 'GET', body) {
  const response = await fetch('/api/v1' + path, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CineFlow': '1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => null)
  const data = await response?.json().catch(() => null)
  if (!response?.ok || !data)
    throw Object.assign(
      new Error(data?.message || 'Cannot reach CineFlow. Start the API and try again.'),
      { status: response?.status || 0 },
    )
  return data
}
function local(path) {
  if (path === '/movies/home') return { rows: offlineRows }
  if (path.startsWith('/movies/search')) {
    const q = new URLSearchParams(path.split('?')[1])
    const results = movies.filter(
      (m) =>
        m.title.toLowerCase().includes((q.get('search') || '').toLowerCase()) &&
        (!q.get('genre') || m.genres.includes(q.get('genre'))) &&
        (!q.get('language') || m.language === q.get('language')) &&
        (!q.get('year') || m.year === Number(q.get('year'))) &&
        (!q.get('rating') || m.rating >= Number(q.get('rating'))),
    )
    const page = Math.max(1, Number(q.get('page')) || 1)
    results.sort((a, b) => b.year - a.year)
    return {
      movies: results.slice((page - 1) * 24, page * 24),
      total: results.length,
      genres: [...new Set(movies.flatMap((m) => m.genres))],
      languages: [...new Set(movies.map((m) => m.language))],
      years: [...new Set(movies.map((m) => m.year))].sort((a, b) => b - a),
    }
  }
}
export function useData(path, revision = 0) {
  const [state, setState] = useState({})
  const key = path + '#' + revision
  useEffect(() => {
    let active = true
    if (!path) return
    const sample = movies.find((m) => path === '/movies/' + m.id)
    const load = sample ? Promise.resolve({ movie: sample }) : api(path)
    load
      .then((data) => {
        if (active) setState({ key, data })
      })
      .catch((e) => {
        const fallback = (!e.status || e.status >= 500) && local(path)
        if (active)
          setState(fallback ? { key, data: fallback, offline: true } : { key, error: e.message })
      })
    return () => {
      active = false
    }
  }, [path, key])
  return state.key === key ? state : { loading: Boolean(path) }
}
