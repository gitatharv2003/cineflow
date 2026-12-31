import assert from 'node:assert/strict'
import { test } from 'node:test'
import { build } from 'vite'
import { catalogData } from '../src/data/catalog.js'
import { readList, writeList, recentlyViewed } from '../src/data/browserLibrary.js'

test('public home, collections and details share one catalog of 42 playable entries', () => {
  const { rows } = catalogData('/movies/home')
  assert.equal(rows.find((row) => row.key === 'hero').items[0].title, 'Ramayana Part 1')
  const avengers = rows.find((row) => row.key === 'avengers').items
  assert.equal(avengers.length, 5)
  const search = catalogData('/movies/search?search=AVENGERS')
  assert.deepEqual(new Set(search.movies), new Set(avengers))
  const movies = new Set(rows.flatMap((row) => row.items))
  assert.equal(movies.size, 42)
  assert.equal(new Set([...movies].map((movie) => movie.trailerUrl)).size, movies.size)
  for (const movie of movies) {
    assert.equal(catalogData('/movies/' + movie.id).movie, movie)
    assert.match(movie.trailerUrl, /^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}$/)
  }
  assert.equal(catalogData('/movies/sample-999'), undefined)
})

test('search filters and pagination work without the server', () => {
  const first = catalogData('/movies/search')
  const second = catalogData('/movies/search?page=2')
  assert.equal(first.movies.length, 24)
  assert.equal(second.movies.length, 18)
  assert.equal(new Set([...first.movies, ...second.movies]).size, first.total)
  const query = '/movies/search?language=hi&genre=Adventure&year=2026&search=ramayana'
  assert.deepEqual(
    catalogData(query).movies.map((movie) => movie.title),
    ['Ramayana Part 1'],
  )
  assert.equal(catalogData('/movies/search?search=Dune&rating=9').total, 0)
})

test('browser lists persist separately, remove duplicates, and tolerate corrupt storage', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const contents = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      setItem: (key, value) => contents.set(key, value),
      getItem: (key) => contents.get(key) ?? null,
      removeItem: (key) => contents.delete(key),
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  const [a, b] = catalogData('/movies/search?search=Avengers').movies
  writeList('watchlist', [a])
  writeList('history', recentlyViewed([b, a], a))
  assert.deepEqual(readList('history'), [a, b])
  writeList('history', [])
  assert.deepEqual(readList('history'), [])
  assert.deepEqual(readList('watchlist'), [a])
  const [key] = contents.keys()
  contents.set(key, JSON.stringify(['unknown', b.trailerUrl, b.trailerUrl]))
  assert.deepEqual(readList('watchlist'), [b])
  contents.set(key, 'broken')
  assert.deepEqual(readList('watchlist'), [])
  Object.defineProperty(globalThis, 'localStorage', {
    get() {
      throw new Error('blocked')
    },
  })
  assert.deepEqual(readList('watchlist'), [])
})

test('Vercel builds a static app without backend calls or account controls', async () => {
  const { output } = await build({ mode: 'demo', logLevel: 'silent', build: { write: false } })
  const script = output
    .filter((file) => file.type === 'chunk')
    .map((file) => file.code)
    .join('\n')
  assert.match(script, /Ramayana Part 1/)
  assert.doesNotMatch(
    script,
    /\/api\/v1|\/auth\/me|Offline preview|Cannot reach CineFlow|Sign in|\/admin\//,
  )
})
