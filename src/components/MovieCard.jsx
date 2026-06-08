import { FaBookmark, FaClock, FaPlay, FaPlus, FaStar } from 'react-icons/fa6'

function MovieCard({ movie, isSaved, onPlay, onSave }) {
  return (
    <article className="group soft-card overflow-hidden rounded-3xl shadow-2xl transition duration-300 hover:-translate-y-1 hover:bg-white/14">
      <div className="relative h-72 overflow-hidden">
        <img
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          src={movie.poster}
          alt={movie.title}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/15"></div>

        <button
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/45 backdrop-blur"
          onClick={onSave}
        >
          {isSaved ? <FaBookmark className="text-amber-300" /> : <FaPlus />}
        </button>

        <button
          className="absolute bottom-3 right-3 grid h-12 w-12 place-items-center rounded-full bg-white text-black shadow-xl"
          onClick={onPlay}
        >
          <FaPlay className="text-base" />
        </button>
      </div>

      <div className="p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="line-clamp-1 text-lg font-black">{movie.title}</h3>
          <span className="rounded-full bg-amber-400 px-2.5 py-1 text-xs font-black text-black">
            {movie.quality}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-white/65">
          <span className="flex items-center gap-1 text-amber-300">
            <FaStar className="text-xs" />
            {movie.rating}
          </span>
          <span className="flex items-center gap-1">
            <FaClock className="text-xs" />
            {movie.runtime}
          </span>
          <span>{movie.genre}</span>
        </div>
      </div>
    </article>
  )
}

export default MovieCard
