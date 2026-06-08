import { FaStar, FaXmark } from 'react-icons/fa6'

function PlayerModal({ movie, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur">
      <section className="glass-panel w-full max-w-5xl overflow-hidden rounded-[2rem]">
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-amber-300">Now Playing</p>
            <h2 className="text-xl font-black">{movie.title}</h2>
          </div>

          <button className="grid h-10 w-10 place-items-center rounded-full bg-white text-black transition hover:scale-105" onClick={onClose}>
            <FaXmark className="text-lg" />
          </button>
        </div>

        {movie.trailerUrl?.includes('youtube.com/embed') ? (
          <iframe
            className="aspect-video w-full bg-black"
            src={`${movie.trailerUrl}?autoplay=1&rel=0`}
            title={`${movie.title} trailer`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          ></iframe>
        ) : (
          <video
            className="aspect-video w-full bg-black"
            src={movie.trailerUrl || movie.video}
            controls
            autoPlay
            muted
            playsInline
            poster={movie.backdrop}
          ></video>
        )}

        <div className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
          <p className="text-sm leading-6 text-white/70">{movie.description}</p>
          <div className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-3 text-sm font-black">
            <FaStar className="text-amber-300" />
            {movie.rating} / 10
          </div>
        </div>
      </section>
    </div>
  )
}

export default PlayerModal
