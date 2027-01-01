import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Play,
  Info,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Pause,
  ChevronLeft,
  Clock3,
  Sparkles,
} from 'lucide-react'
import { useCine } from '../context'
import { Art, Rating, Save, Card, Loader, Empty } from './Common'
import { useData } from '../api/client'
import { languages } from '../data/movies'
function Hero({ items }) {
  const [idx, setIndex] = useState(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const { watch, modal } = useCine()
  const i = (idx ?? 0) % items.length
  const dotStart = Math.max(0, Math.min(i - 2, items.length - 5))
  const movie = items[i]
  const manual = (index) => {
    setIndex((index + items.length) % items.length)
    setPaused(true)
  }
  useEffect(() => {
    if (paused || modal || items.length < 2) return
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((prev) => ((prev ?? 0) + 1) % items.length)
    }, 14000)
    return () => clearInterval(timer)
  }, [paused, modal, items.length])
  return (
    <section className={idx === null ? 'hero' : 'hero cycling'} aria-label="Featured movies">
      <div
        key={movie.id}
        className={
          'scene ' +
          (movie.backdrop === '/cinema/ramayana.jpg'
            ? 'ramayana'
            : movie.backdrop === movie.poster
              ? 'portrait'
              : movie.backdrop?.includes('irVNGjRFZGk')
                ? 'doom'
                : '')
        }
      >
        <Art movie={movie} wide eager />
      </div>
      <div key={'copy' + movie.id} className="hero-copy">
        <div className="eyebrow">
          <Sparkles size={15} fill="currentColor" />
          In the spotlight
        </div>
        <h1 className={movie.title.length > 17 ? 'long' : ''}>{movie.title}</h1>
        <div className="meta">
          <Rating movie={movie} />
          <span>{movie.year}</span>
          {movie.runtime && (
            <span>
              <Clock3 size={15} />
              {movie.runtime}
            </span>
          )}
          <span>{languages[movie.language] || movie.language}</span>
          {movie.genres?.slice(0, 2).map((g) => (
            <b key={g}>{g}</b>
          ))}
        </div>
        <p>{movie.description}</p>
        <div className="actions">
          {movie.trailerUrl && (
            <button className="btn primary" onClick={() => watch(movie)}>
              <Play fill="currentColor" size={19} />
              Watch trailer
            </button>
          )}
          <Link className="btn secondary" to={'/movie/' + movie.id}>
            <Info size={19} />
            More info
          </Link>
          <Save movie={movie} />
        </div>
      </div>
      {items.length > 1 && (
        <div className="hero-controls">
          <div className="dots">
            {items.slice(dotStart, dotStart + 5).map((item, n) => (
              <button
                className={n + dotStart === i ? 'current' : ''}
                key={item.id}
                aria-current={n + dotStart === i}
                aria-label={'Show ' + item.title}
                onClick={() => manual(n + dotStart)}
              />
            ))}
            <button
              className="pause"
              aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={12} fill="currentColor" /> : <Pause size={12} fill="currentColor" />}
            </button>
          </div>
          <div className="slide-nav">
            <span>
              <strong>{String(i + 1).padStart(2, '0')}</strong> / {String(items.length).padStart(2, '0')}
            </span>
            <button className="icon" aria-label="Previous movie" onClick={() => manual(i - 1)}>
              <ArrowLeft />
            </button>
            <button className="icon" aria-label="Next movie" onClick={() => manual(i + 1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
function Shelf({ row }) {
  const track = useRef(null)
  const [scroll, setScroll] = useState([false, false])
  useEffect(() => {
    const el = track.current
    const measure = () => {
      const left = el.scrollLeft > 3
      const right = el.scrollWidth - el.scrollLeft - el.clientWidth > 3
      setScroll((prev) => (prev[0] === left && prev[1] === right ? prev : [left, right]))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [row])
  const move = (dir) =>
    track.current.scrollBy({
      left: dir * track.current.clientWidth * 0.84,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  const wide = row.items.every((m) => m.poster?.includes('i.ytimg.com'))
  return (
    <section className="shelf">
      <div className="shelf-head">
        <h2>{row.title}</h2>
        <div className="actions">
          {(scroll[0] || scroll[1]) && (
            <>
              <button
                className="icon"
                disabled={!scroll[0]}
                aria-label={'Scroll ' + row.title + ' left'}
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </button>
              <button
                className="icon"
                disabled={!scroll[1]}
                aria-label={'Scroll ' + row.title + ' right'}
                onClick={() => move(1)}
              >
                <ChevronRight />
              </button>
            </>
          )}
          <Link to={row.key === 'saved' ? '/watchlist' : '/collection/' + row.key}>
            View all <ChevronRight size={16} />
          </Link>
        </div>
      </div>
      <div className={'rail' + (wide ? ' landscape' : '')} ref={track}>
        {row.items.map((m) => (
          <Card key={m.id} movie={m} wide={wide} />
        ))}
      </div>
    </section>
  )
}
export default function Home() {
  const { saved } = useCine()
  const { data, error } = useData('/movies/home')
  if (error) return <Empty title={error} />
  if (!data) return <Loader />
  const hero = data.rows.find((r) => r.key === 'hero')
  const rows = data.rows.filter((r) => r !== hero)
  if (!data.rows.length)
    return <Empty title="The catalog is empty">Add movies from the admin console.</Empty>
  return (
    <>
      <Hero items={hero?.items || rows[0].items.slice(0, 5)} />
      <div className="shelves">
        {rows.map((row) => (
          <Shelf row={row} key={row.key} />
        ))}
        {saved.length > 0 && <Shelf row={{ key: 'saved', title: 'My Watchlist', items: saved }} />}
      </div>
    </>
  )
}
