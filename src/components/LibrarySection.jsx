import { FaFilter, FaLayerGroup } from 'react-icons/fa6'
import MovieCard from './MovieCard'

function LibrarySection({
  categories,
  activeCategory,
  setActiveCategory,
  movies,
  watchlist,
  onPlay,
  onSave,
}) {
  return (
    <section className="glass-panel rounded-[2rem] p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <FaLayerGroup />
            Library
          </p>
          <h2 className="mt-1 text-2xl font-black">Curated for tonight</h2>
        </div>

        <div className="flex max-w-full gap-2 overflow-x-auto rounded-full bg-white/10 p-1 scrollbar-hide">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400 text-black">
            <FaFilter className="text-sm" />
          </span>
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category
                  ? 'shrink-0 rounded-full bg-white px-4 py-2 text-sm font-black text-black'
                  : 'shrink-0 rounded-full px-4 py-2 text-sm font-bold text-white/70'
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {movies.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isSaved={watchlist.includes(movie.id)}
              onPlay={() => onPlay(movie)}
              onSave={() => onSave(movie.id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-white/30 p-10 text-center">
          <p className="text-lg font-black">No movies found</p>
          <p className="mt-2 text-sm text-white/60">Try another search or category.</p>
        </div>
      )}
    </section>
  )
}

export default LibrarySection
