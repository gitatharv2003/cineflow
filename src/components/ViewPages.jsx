import { useEffect, useState, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Play, Search, ExternalLink, Trash2, ChevronLeft, Film } from 'lucide-react'
import { api, isDemo, useData } from '../api/client'
import { languages } from '../data/movies'
import { useCine } from '../context'
import { Save, Art, Rating, Card, Pager, Empty, Loader } from './Common'
function Grid({ movies }) {
  return movies?.length ? (
    <div className="movie-grid">
      {movies.map((movie) => (
        <Card key={movie.id} movie={movie} />
      ))}
    </div>
  ) : (
    <Empty title="No movies here yet">
      <Link to="/explore">Explore the catalog</Link>
    </Empty>
  )
}
export function Explore() {
  const [params, set] = useSearchParams()
  const query = params.toString()
  const [request, setRequest] = useState(query)
  const { data, error } = useData('/movies/search?' + request)
  useEffect(() => {
    if (request === query) return
    const delay = params.get('search') === new URLSearchParams(request).get('search') ? 0 : 250
    const timer = setTimeout(() => setRequest(query), delay)
    return () => clearTimeout(timer)
  }, [params, query, request])
  function select(key, value) {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    set(next, { replace: key === 'search' })
  }
  const items = data ? [...data.movies, ...(data.remote || [])] : []
  return (
    <div className="page">
      <h1>Explore</h1>
      <div className="filters">
        <label className="search-box">
          <Search />
          <input
            maxLength={100}
            type="search"
            placeholder="Find a movie"
            aria-label="Find a movie"
            value={params.get('search') || ''}
            onChange={(e) => select('search', e.target.value)}
          />
        </label>
        {Object.entries({
          genre: data?.genres,
          language: data?.languages,
          year: data?.years,
          rating: [9, 8, 7, 6, 5],
        }).map(([key, opts]) => (
          <select
            aria-label={key}
            key={key}
            value={params.get(key) || ''}
            onChange={(e) => select(key, e.target.value)}
          >
            <option value="">All {key === 'language' ? 'languages' : key + 's'}</option>
            {(opts || [params.get(key)]).filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {key === 'rating' ? s + '+ stars' : languages[s] || s}
              </option>
            ))}
          </select>
        ))}
        <button className="link" onClick={() => set({})}>
          Reset
        </button>
      </div>
      {error ? (
        <Empty title={error} />
      ) : !data ? (
        <Loader />
      ) : (
        <>
          {data.warning && <p>{data.warning}</p>}
          {!items.length ? (
            <Empty title="No matches">Try another title or remove a filter.</Empty>
          ) : (
            <Grid movies={items} />
          )}
          <Pager
            page={data.page || Number(params.get('page') || 1)}
            total={data.total}
            more={data.more}
            onPage={(n) => select('page', n)}
          />
        </>
      )}
    </div>
  )
}
export function ShelfPage() {
  const { key } = useParams()
  const { data, error } = useData('/movies/home')
  const row = data?.rows?.find((r) => r.key === key)
  if (!data && !error) return <Loader />
  return (
    <div className="page">
      <h1>{row?.title || 'Collection unavailable'}</h1>
      <Grid movies={row?.items} />
    </div>
  )
}
export function Library({ history = false }) {
  const { user, saved, recent, clearHistory, auth, toast } = useCine()
  const [revision, setRev] = useState(0)
  const { data, error } = useData(user && history ? '/history' : '', revision)
  const items = history ? (isDemo ? recent : data?.movies) : saved
  async function clear() {
    if (!confirm('Clear your recently viewed movies?')) return
    if (isDemo) return clearHistory()
    try {
      await api('/history', 'DELETE')
      setRev((n) => n + 1)
    } catch (e) {
      toast(e.message)
    }
  }
  const title = history ? 'Recently viewed' : 'My Watchlist'
  return (
    <div className="page">
      <div className="shelf-head">
        <h1>{title}</h1>
        {history && items?.length > 0 && (
          <button className="link" onClick={clear}>
            <Trash2 size={16} />
            Clear history
          </button>
        )}
      </div>
      {!isDemo && !user ? (
        <Empty title="Sign in to access your library">
          <button className="btn primary" onClick={() => auth('login')}>
            Sign in
          </button>
        </Empty>
      ) : error ? (
        <Empty title={error} />
      ) : !items ? (
        <Loader />
      ) : (
        <>
          {isDemo && <p className="small library-note">Saved only in this browser.</p>}
          <Grid movies={items} />
        </>
      )}
    </div>
  )
}
export function Details() {
  const { id } = useParams()
  const { watch, recordActivity } = useCine()
  const { data, error } = useData('/movies/' + id)
  const movie = data?.movie
  const logged = useRef(null)
  useEffect(() => {
    if (movie && logged.current !== id) {
      logged.current = id
      recordActivity(movie, 'view')
    }
  }, [movie, id, recordActivity])
  if (error || (isDemo && !movie))
    return (
      <Empty title={error || 'Movie unavailable.'}>
        <Link to="/explore">Browse movies</Link>
      </Empty>
    )
  if (!movie) return <Loader />
  const labels = { flatrate: 'Subscription', free: 'Free', ads: 'With ads', rent: 'Rent', buy: 'Buy' }
  return (
    <div className="details page">
      <Art movie={movie} wide className="ambience" />
      <Link className="link" to="/explore">
        <ChevronLeft size={16} />
        Explore
      </Link>
      <div className="detail-grid">
        <Art movie={movie} eager className="detail-poster" />
        <div>
          <div className="eyebrow">
            <Film size={16} />
            Movie details
          </div>
          <h1>{movie.title}</h1>
          <div className="meta">
            <Rating movie={movie} />
            <span>{movie.year}</span>
            {movie.runtime && <span>{movie.runtime}</span>}
            <span>{languages[movie.language] || movie.language}</span>
            {movie.genres?.map((g) => (
              <b key={g}>{g}</b>
            ))}
          </div>
          <p>{movie.description || 'No synopsis is available yet.'}</p>
          <div className="actions">
            {movie.trailerUrl ? (
              <button className="btn primary" onClick={() => watch(movie)}>
                <Play fill="currentColor" size={17} />
                Watch trailer
              </button>
            ) : (
              <span className="small">Trailer unavailable</span>
            )}
            <Save movie={movie} label />
          </div>
          {movie.cast?.length > 0 && (
            <>
              <h3>Cast</h3>
              <p>{movie.cast.join(' · ')}</p>
            </>
          )}
          <h3>Where to watch in India</h3>
          {movie.providers?.length ? (
            <>
              <div className="providers">
                {movie.providers.map((p) => (
                  <span key={p.name + p.type}>
                    {p.name} · {labels[p.type]}
                  </span>
                ))}
              </div>
              {movie.watchUrl && (
                <a className="link" href={movie.watchUrl} target="_blank" rel="noreferrer">
                  View options on TMDB <ExternalLink size={15} />
                </a>
              )}
              <p className="small">Availability data by JustWatch</p>
            </>
          ) : (
            <p className="small">
              {movie.source === 'demo'
                ? 'OTT listings are unavailable for this sample title.'
                : 'No Indian streaming options have been reported.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
export function Credits() {
  return (
    <div className="page prose">
      <h1>Credits</h1>
      <h2>Movie data and artwork</h2>
      <a className="tmdb" href="https://www.themoviedb.org">
        <img alt="TMDB" src="/tmdb.svg" />
      </a>
      <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      <p>
        Streaming availability for India is provided by{' '}
        <a href="https://www.justwatch.com/in">JustWatch</a>. Trailers are embedded from YouTube. Local
        sample selections are curated, and their ratings are illustrative.
      </p>
    </div>
  )
}
