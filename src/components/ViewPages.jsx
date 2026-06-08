import { FaCircleDown, FaCompass, FaGear, FaHeart, FaRegClock, FaUser } from 'react-icons/fa6'
import LibrarySection from './LibrarySection'
import MovieCard from './MovieCard'
import WatchlistPanel from './WatchlistPanel'

function PageHeader({ icon, eyebrow, title, children }) {
  return (
    <div className="glass-panel mb-6 rounded-[2rem] p-5">
      <p className="flex items-center gap-2 text-sm font-bold text-amber-300">
        {icon}
        {eyebrow}
      </p>
      <h2 className="mt-1 text-3xl font-black">{title}</h2>
      {children && <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">{children}</p>}
    </div>
  )
}

function MovieGrid({ movies, watchlist, onPlay, onSave }) {
  if (movies.length === 0) {
    return (
      <div className="glass-panel rounded-[2rem] p-10 text-center">
        <p className="text-xl font-black">Nothing here yet</p>
        <p className="mt-2 text-sm text-white/60">Movies will appear here once there is something to show.</p>
      </div>
    )
  }

  return (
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
  )
}

export function DiscoverPage({
  categories,
  activeCategory,
  setActiveCategory,
  movies,
  watchlist,
  onPlay,
  onSave,
}) {
  return (
    <>
      <PageHeader icon={<FaCompass />} eyebrow="Discover" title="Explore the catalog">
        Browse every movie by genre and use the search bar above to narrow the list instantly.
      </PageHeader>

      <LibrarySection
        categories={categories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        movies={movies}
        watchlist={watchlist}
        onPlay={onPlay}
        onSave={onSave}
      />
    </>
  )
}

export function FavoritesPage({ savedMovies, watchlist, onPlay, onSave }) {
  return (
    <>
      <PageHeader icon={<FaHeart />} eyebrow="Favorites" title="Your saved movies">
        This page shows the movies you saved to your personal watchlist.
      </PageHeader>
      <MovieGrid movies={savedMovies} watchlist={watchlist} onPlay={onPlay} onSave={onSave} />
    </>
  )
}

export function DownloadsPage({ movies, watchlist, onPlay, onSave }) {
  const downloadableMovies = movies.filter((movie) => movie.quality === '4K' || movie.quality === 'HD')

  return (
    <>
      <PageHeader icon={<FaCircleDown />} eyebrow="Downloads" title="Offline-ready picks">
        In this version, downloads are represented as a managed list. Admins can later connect real downloadable files.
      </PageHeader>
      <MovieGrid movies={downloadableMovies} watchlist={watchlist} onPlay={onPlay} onSave={onSave} />
    </>
  )
}

export function HistoryPage({ history, watchlist, onPlay, onSave }) {
  return (
    <>
      <PageHeader icon={<FaRegClock />} eyebrow="History" title="Recently watched">
        Every movie you open from Watch Now appears here during this session.
      </PageHeader>
      <MovieGrid movies={history} watchlist={watchlist} onPlay={onPlay} onSave={onSave} />
    </>
  )
}

export function SettingsPage({ user, onAuthClick, onLogout, watchlist, onPlay }) {
  return (
    <>
      <PageHeader icon={<FaGear />} eyebrow="Settings" title="Account and app settings">
        Manage your session and review the current app configuration.
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <section className="glass-panel rounded-[2rem] p-5">
          <div className="mb-6 flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-3xl bg-amber-400 text-2xl text-black">
              <FaUser />
            </span>
            <div>
              <p className="text-sm font-bold text-white/55">Signed in as</p>
              <h3 className="text-2xl font-black">{user ? user.name : 'Guest user'}</h3>
              <p className="text-sm font-bold text-amber-300">{user ? `${user.email} / ${user.role}` : 'Login to save movies'}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              className="rounded-full bg-amber-400 px-5 py-3 font-black text-black"
              onClick={user ? onLogout : onAuthClick}
            >
              {user ? 'Logout' : 'Login or register'}
            </button>
            <button className="rounded-full bg-white px-5 py-3 font-black text-black">
              Backend: API enabled
            </button>
          </div>
        </section>

        <WatchlistPanel savedMovies={watchlist} onPlay={onPlay} />
      </div>
    </>
  )
}
