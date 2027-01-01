import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, Film, Star, Plus, Check, ArrowLeft, ArrowRight, Play } from 'lucide-react'
import { useCine } from '../context'
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img src="/favicon.svg" alt="" />
      CineFlow
    </Link>
  )
}
export function Art({ movie, wide = false, eager = false, className = '' }) {
  const [failed, setFailed] = useState('')
  const src = (wide && movie.backdrop) || movie.poster
  if (!src || failed === src)
    return (
      <div className={'missing ' + className}>
        <Film />
        <span>{movie.title}</span>
      </div>
    )
  return (
    <img
      src={src}
      className={className}
      alt=""
      decoding="async"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(src)}
    />
  )
}
export function Dialog({ title, onClose, children, variant = '' }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      className={variant}
      ref={dialog}
      aria-label={title}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="dialog-body">
        <button className="icon close" aria-label="Close" onClick={onClose}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Loader() {
  return (
    <div className="loading" role="status" aria-label="Loading">
      <i />
      {Array.from({ length: 6 }, (_, i) => (
        <b key={i} />
      ))}
    </div>
  )
}
export function Empty({ title, children }) {
  return (
    <div className="empty">
      <Film size={36} />
      <h2>{title}</h2>
      {children}
    </div>
  )
}
export function Rating({ movie }) {
  return movie.rating > 0 ? (
    <span className="rating">
      <Star size={15} fill="currentColor" />
      {movie.rating.toFixed(1)}
    </span>
  ) : null
}
export function Save({ movie, label = false }) {
  const { saved, toggle } = useCine()
  const isSaved = saved.some((m) => m.id === movie.id || (m.tmdbId && m.tmdbId === movie.tmdbId))
  const text = isSaved ? 'Remove from watchlist' : 'Add to watchlist'
  return (
    <button
      className={(label ? 'btn secondary' : 'icon save') + (isSaved ? ' chosen' : '')}
      aria-pressed={isSaved}
      aria-label={text + ' · ' + movie.title}
      title={text}
      onClick={() => toggle(movie)}
    >
      {isSaved ? <Check /> : <Plus />}
      {label && (isSaved ? 'Saved' : 'Watchlist')}
    </button>
  )
}
export function Card({ movie, wide = false }) {
  const videos = wide || movie.poster?.includes('i.ytimg.com')
  return (
    <article className={'card min-w-0 relative' + (videos ? ' wide' : '')}>
      <Link to={'/movie/' + movie.id}>
        <div className="art">
          <Art movie={movie} wide={wide} />
          <Rating movie={movie} />
          <span className="open">
            <Play size={20} fill="currentColor" />
          </span>
        </div>
        <h3>{movie.title}</h3>
        <div className="small">{[movie.year, movie.genre].filter(Boolean).join('  •  ')}</div>
      </Link>
      <Save movie={movie} />
    </article>
  )
}
export function Pager({ page, total, more, onPage }) {
  return !more && total <= 24 && page === 1 ? null : (
    <div className="pager">
      <button
        aria-label="Previous page"
        className="icon"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        <ArrowLeft />
      </button>
      Page {page}
      <button
        className="icon"
        aria-label="Next page"
        disabled={!more && page * 24 >= total}
        onClick={() => onPage(page + 1)}
      >
        <ArrowRight />
      </button>
    </div>
  )
}
