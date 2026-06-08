import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiFetch, clearToken, getToken } from './api/client'
import './App.css'
import AdminDashboard from './components/AdminDashboard'
import AppShell from './components/AppShell'
import AuthModal from './components/AuthModal'
import HeroSection from './components/HeroSection'
import LibrarySection from './components/LibrarySection'
import PlayerModal from './components/PlayerModal'
import StatsBar from './components/StatsBar'
import {
  DiscoverPage,
  DownloadsPage,
  FavoritesPage,
  HistoryPage,
  SettingsPage,
} from './components/ViewPages'
import WatchlistPanel from './components/WatchlistPanel'
import { movies as fallbackMovies } from './data/movies'

function App() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchText, setSearchText] = useState('')
  const [movies, setMovies] = useState([])
  const [watchlist, setWatchlist] = useState([])
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [user, setUser] = useState(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [currentView, setCurrentView] = useState('home')
  const [viewHistory, setViewHistory] = useState([])
  const [statusMessage, setStatusMessage] = useState('')

  const loadMovies = useCallback(async () => {
    try {
      const data = await apiFetch('/movies')
      setMovies(data.movies)
      setStatusMessage('')
    } catch {
      setMovies(fallbackMovies)
      setStatusMessage('Backend is offline, showing local demo movies.')
    }
  }, [])

  const loadWatchlist = useCallback(async () => {
    if (!getToken()) {
      setWatchlist([])
      return
    }

    try {
      const data = await apiFetch('/watchlist')
      setWatchlist(data.watchlist)
    } catch {
      setWatchlist([])
    }
  }, [])

  useEffect(() => {
    loadMovies()

    if (getToken()) {
      apiFetch('/auth/me')
        .then((data) => {
          setUser(data.user)
          loadWatchlist()
        })
        .catch(() => {
          clearToken()
          setUser(null)
        })
    }
  }, [loadMovies, loadWatchlist])

  const categories = useMemo(() => {
    const movieGenres = movies.map((movie) => movie.genre)
    return ['All', ...new Set(movieGenres)]
  }, [movies])

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesCategory = activeCategory === 'All' || movie.genre === activeCategory
      const matchesSearch = movie.title.toLowerCase().includes(searchText.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, movies, searchText])

  const watchlistIds = watchlist.map((movie) => movie.id)
  const featuredMovie = movies[0]

  async function toggleWatchlist(movieId) {
    if (!user) {
      setIsAuthOpen(true)
      return
    }

    const isSaved = watchlistIds.includes(movieId)

    try {
      const data = await apiFetch(`/watchlist/${movieId}`, {
        method: isSaved ? 'DELETE' : 'POST',
      })
      setWatchlist(data.watchlist)
    } catch (err) {
      setStatusMessage(err.message)
    }
  }

  function handleAuth(authUser) {
    setUser(authUser)
    loadWatchlist()
  }

  function handleLogout() {
    clearToken()
    setUser(null)
    setWatchlist([])
    setCurrentView('home')
  }

  async function refreshAdminData() {
    await loadMovies()
    await loadWatchlist()
  }

  function openMovie(movie) {
    setSelectedMovie(movie)
    setViewHistory((currentHistory) => [
      movie,
      ...currentHistory.filter((item) => item.id !== movie.id),
    ].slice(0, 8))
  }

  function renderCurrentView() {
    if (currentView === 'admin' && user?.role === 'admin') {
      return <AdminDashboard movies={movies} onMoviesChanged={refreshAdminData} />
    }

    if (currentView === 'discover') {
      return (
        <DiscoverPage
          categories={categories}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          movies={filteredMovies}
          watchlist={watchlistIds}
          onPlay={openMovie}
          onSave={toggleWatchlist}
        />
      )
    }

    if (currentView === 'favorites') {
      return (
        <FavoritesPage
          savedMovies={watchlist}
          watchlist={watchlistIds}
          onPlay={openMovie}
          onSave={toggleWatchlist}
        />
      )
    }

    if (currentView === 'downloads') {
      return (
        <DownloadsPage
          movies={filteredMovies}
          watchlist={watchlistIds}
          onPlay={openMovie}
          onSave={toggleWatchlist}
        />
      )
    }

    if (currentView === 'history') {
      return (
        <HistoryPage
          history={viewHistory}
          watchlist={watchlistIds}
          onPlay={openMovie}
          onSave={toggleWatchlist}
        />
      )
    }

    if (currentView === 'settings') {
      return (
        <SettingsPage
          user={user}
          watchlist={watchlist}
          onPlay={openMovie}
          onAuthClick={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
        />
      )
    }

    return (
      <>
        {featuredMovie && (
          <HeroSection
            movie={featuredMovie}
            isSaved={watchlistIds.includes(featuredMovie.id)}
            onPlay={() => openMovie(featuredMovie)}
            onSave={() => toggleWatchlist(featuredMovie.id)}
          />
        )}

        <StatsBar movies={movies} watchlistCount={watchlist.length} />

        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <LibrarySection
            categories={categories}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            movies={filteredMovies}
            watchlist={watchlistIds}
            onPlay={openMovie}
            onSave={toggleWatchlist}
          />

          <WatchlistPanel savedMovies={watchlist} onPlay={openMovie} />
        </div>
      </>
    )
  }

  return (
    <AppShell
      searchText={searchText}
      setSearchText={setSearchText}
      user={user}
      currentView={currentView}
      setCurrentView={setCurrentView}
      onAuthClick={() => setIsAuthOpen(true)}
      onLogout={handleLogout}
    >
      {statusMessage && (
        <p className="mb-5 rounded-3xl bg-amber-400/15 px-5 py-3 text-sm font-bold text-amber-100">
          {statusMessage}
        </p>
      )}

      {renderCurrentView()}

      {isAuthOpen && <AuthModal onClose={() => setIsAuthOpen(false)} onAuth={handleAuth} />}

      {selectedMovie && (
        <PlayerModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
    </AppShell>
  )
}

export default App
