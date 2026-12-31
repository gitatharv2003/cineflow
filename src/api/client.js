import { useEffect, useState } from 'react'
import { catalogData } from '../data/catalog'

export const isDemo = import.meta.env.MODE === 'demo'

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
function useBundledData(path) {
  if (!path) return {}
  const data = catalogData(path)
  return data ? { data } : { error: 'Movie unavailable.' }
}

function useRemoteData(path, revision = 0) {
  const [state, setState] = useState({})
  const key = path + '#' + revision
  useEffect(() => {
    let active = true
    if (!path) return
    const sample = path.startsWith('/movies/sample-') && catalogData(path)
    const load = sample ? Promise.resolve(sample) : api(path)
    load
      .then((data) => {
        if (active) setState({ key, data })
      })
      .catch((e) => {
        const fallback = (!e.status || e.status >= 500) && catalogData(path)
        if (active)
          setState(fallback ? { key, data: fallback, offline: true } : { key, error: e.message })
      })
    return () => {
      active = false
    }
  }, [path, key])
  return state.key === key ? state : { loading: Boolean(path) }
}

export const useData = isDemo ? useBundledData : useRemoteData
