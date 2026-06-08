import { FaBookmark, FaPlay, FaPlus, FaStar } from 'react-icons/fa6'

function HeroSection({ movie, isSaved, onPlay, onSave }) {
  return (
    <section className="glass-panel relative min-h-[460px] overflow-hidden rounded-[2rem]">
      <img
        className="absolute inset-0 h-full w-full object-cover"
        src={movie.backdrop}
        alt={movie.title}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/10"></div>
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent"></div>

      <div className="relative grid min-h-[460px] items-end gap-8 p-6 md:grid-cols-[1fr_240px] md:p-8">
        <div className="max-w-2xl">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
            <span className="rounded-full bg-amber-400 px-3 py-1 text-black">Featured</span>
            <span className="rounded-full bg-white/15 px-3 py-1">{movie.quality}</span>
            <span className="rounded-full bg-white/15 px-3 py-1">{movie.genre}</span>
          </div>

          <h2 className="text-5xl font-black leading-none tracking-tight md:text-7xl">
            {movie.title}
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-bold text-white/80">
            <span className="flex items-center gap-1 text-amber-300">
              <FaStar className="text-sm" />
              {movie.rating}
            </span>
            <span>{movie.year}</span>
            <span>{movie.runtime}</span>
          </div>

          <p className="mt-5 max-w-xl text-sm leading-6 text-white/75">{movie.description}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-black shadow-xl transition hover:scale-105"
              onClick={onPlay}
            >
              <FaPlay className="text-sm" />
              Watch Now
            </button>

            <button
              className="flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-black shadow-xl shadow-amber-400/20 transition hover:scale-105"
              onClick={onSave}
            >
              {isSaved ? <FaBookmark className="text-sm" /> : <FaPlus className="text-sm" />}
              {isSaved ? 'Saved' : 'My List'}
            </button>
          </div>
        </div>

        <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur md:block">
          <img className="h-80 w-full rounded-2xl object-cover" src={movie.poster} alt={movie.title} />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
