import { useCallback, useEffect, useRef, useState } from 'react'
import { readList, writeList, recentlyViewed } from './data/browserLibrary'

function useBrowserList(name, toast) {
  const [items, setItems] = useState(() => readList(name))
  const previous = useRef(items)
  useEffect(() => {
    if (items === previous.current) return
    previous.current = items
    try {
      writeList(name, items)
    } catch {
      toast('Browser storage unavailable. Changes will last only in this tab.')
    }
  }, [items, name, toast])
  return [items, setItems]
}

export function useBrowserSession(toast) {
  const [saved, setSaved] = useBrowserList('watchlist', toast)
  const [recent, setRecent] = useBrowserList('history', toast)
  const recordActivity = useCallback(
    (movie) => {
      setRecent((items) => recentlyViewed(items, movie))
    },
    [setRecent],
  )

  function toggle(movie) {
    const hasMovie = saved.some((item) => item.id === movie.id)
    setSaved(hasMovie ? saved.filter((item) => item.id !== movie.id) : [movie, ...saved])
    toast(hasMovie ? 'Removed from watchlist' : 'Added to watchlist')
  }

  return { saved, toggle, recent, recordActivity, clearHistory: () => setRecent([]) }
}
