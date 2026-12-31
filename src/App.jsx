import { lazy, Suspense, useState, useEffect, useCallback, useRef } from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { api } from './api/client'
import { CineContext } from './context'
import AppShell from './components/AppShell'
import AuthModal, { Account, LinkPage } from './components/AuthModal'
import PlayerModal from './components/PlayerModal'
import Home from './components/Home'
import { Loader, Empty } from './components/Common'
import { Details, Explore, Library, Credits, ShelfPage } from './components/ViewPages'
import './App.css'
import './responsive.css'
const Admin = lazy(() => import('./components/AdminDashboard'))
function CineFlow() {
  const [session, setSession] = useState(null)
  const [saved, setSaved] = useState([])
  const [auth, setAuth] = useState('')
  const [movie, setMovie] = useState(null)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const timer = useRef(0)
  const toast = useCallback((text) => {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), 3400)
  }, [])
  const user = session?.user
  useEffect(() => {
    localStorage.removeItem('cineflow_token')
    let alive = true
    const refresh = () =>
      api('/auth/me')
        .then((data) => {
          if (alive) setSession(data)
        })
        .catch(() => {
          if (alive) setSession({ offline: true })
        })
    refresh()
    window.addEventListener('online', refresh)
    const t = setInterval(() => {
      if (!document.hidden) refresh()
    }, 30000)
    return () => {
      alive = false
      clearInterval(t)
      window.removeEventListener('online', refresh)
    }
  }, [])
  useEffect(() => {
    let alive = true
    if (user?.id)
      api('/watchlist')
        .then((data) => {
          if (alive) setSaved(data.movies)
        })
        .catch((e) => toast(e.message))
    return () => {
      alive = false
    }
  }, [user?.id, toast])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  function signedIn(account) {
    setSession((s) => ({ ...s, offline: false, user: account }))
    if (user?.id !== account?.id) setSaved([])
  }
  async function logout(all) {
    try {
      await api(all ? '/auth/logout-all' : '/auth/logout', 'POST')
      signedIn(null)
      navigate('/')
    } catch (e) {
      toast(e.message)
    }
  }
  async function toggle(item) {
    if (!user) {
      setAuth('login')
      return
    }
    const current = saved.find((m) => m.id === item.id || (m.tmdbId && m.tmdbId === item.tmdbId))
    try {
      const data = await api('/watchlist/' + (current?.id || item.id), current ? 'DELETE' : 'POST')
      setSaved(data.movies)
      toast(current ? 'Removed from watchlist' : 'Added to watchlist')
    } catch (e) {
      if (e.status === 401) {
        signedIn(null)
        setAuth('login')
      }
      toast(e.message)
    }
  }
  const admin = pathname === '/admin' || pathname.startsWith('/admin/')
  const context = {
    ...session,
    user,
    saved: user ? saved : [],
    signedIn,
    logout,
    toggle,
    toast,
    watch: setMovie,
    auth: setAuth,
    modal: Boolean(movie || auth),
  }
  return (
    <CineContext.Provider value={context}>
      {admin ? (
        <Suspense fallback={<Loader />}>
          {!session ? (
            <Loader />
          ) : !user ? (
            <LinkPage mode="login" />
          ) : user.role === 'admin' ? (
            <Admin />
          ) : (
            <Empty title="Admin access required">
              <Link to="/">Go home</Link>
            </Empty>
          )}
        </Suspense>
      ) : (
        <AppShell>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/collection/:key" element={<ShelfPage />} />
            <Route path="/watchlist" element={<Library />} />
            <Route path="/history" element={<Library history />} />
            <Route path="/movie/:id" element={<Details />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="/account" element={<Account />} />
            <Route path="/verify" element={<LinkPage mode="verify" />} />
            <Route path="/reset" element={<LinkPage mode="reset" />} />
            <Route
              path="*"
              element={
                <Empty title="Page not found">
                  <Link to="/">Go home</Link>
                </Empty>
              }
            />
          </Routes>
        </AppShell>
      )}
      {auth && <AuthModal mode={auth} onClose={() => setAuth('')} />}
      {movie && <PlayerModal movie={movie} onClose={() => setMovie(null)} />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </CineContext.Provider>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <CineFlow />
    </BrowserRouter>
  )
}
