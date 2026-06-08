import { FaPlay, FaPlus } from 'react-icons/fa6'

function WatchlistPanel({ savedMovies, onPlay }) {
  return (
    <aside className="glass-panel h-fit rounded-[2rem] p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-amber-300">Queue</p>
          <h2 className="text-2xl font-black">My Watchlist</h2>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-400 text-black">
          <FaPlus />
        </span>
      </div>

      {savedMovies.length === 0 ? (
        <div className="rounded-3xl bg-white/10 p-6 text-center">
          <p className="font-black">No saved movies yet</p>
          <p className="mt-2 text-sm text-white/60">Tap My List on any movie to save it here.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {savedMovies.map((movie) => (
            <button
              key={movie.id}
              className="flex items-center gap-3 rounded-3xl bg-white/10 p-3 text-left transition hover:bg-white/15"
              onClick={() => onPlay(movie)}
            >
              <img className="h-16 w-12 rounded-xl object-cover" src={movie.poster} alt={movie.title} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-black">{movie.title}</p>
                <p className="text-xs font-bold text-white/55">{movie.genre} / {movie.runtime}</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-black">
                <FaPlay className="text-xs" />
              </span>
            </button>
          ))}
        </div>
      )}
    </aside>
  )
}

export default WatchlistPanel
