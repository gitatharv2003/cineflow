import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { House, Compass, Bookmark, History, Search, UserRound, Shield, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Brand } from './Common'
import { useCine } from '../context'
import { isDemo } from '../api/client'
const links = [
  ['/', 'Home', House],
  ['/explore', 'Explore', Compass],
  ['/watchlist', 'Watchlist', Bookmark],
  ['/history', 'History', History],
]
export default function AppShell({ children }) {
  const { user, auth, offline } = useCine()
  const [open, setOpen] = useState(false)
  const input = useRef(null)
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  const { pathname } = useLocation()
  const navigate = useNavigate()
  function find(e) {
    e.preventDefault()
    const term = e.target.elements.search.value.trim()
    navigate('/explore' + (term ? '?search=' + encodeURIComponent(term) : ''))
    setOpen(false)
    e.target.reset()
  }
  const nav = links.map(([to, text, Icon]) => (
    <NavLink key={to} to={to}>
      <Icon size={20} />
      {text}
    </NavLink>
  ))
  return (
    <>
      <header className={'bar ' + (pathname === '/' ? 'overlay' : '')}>
        <Brand />
        <nav className="desktop-nav">{nav}</nav>
        <div className="actions">
          <form
            className={'quick-search ' + (open ? 'expanded' : '')}
            role="search"
            onSubmit={find}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
            }}
          >
            <button type="submit" aria-label="Submit search">
              <Search size={18} />
            </button>
            <input
              ref={input}
              name="search"
              type="search"
              aria-label="Search movies"
              placeholder="Search movies"
              maxLength="100"
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false)
              }}
            />
            <button
              className="mobile icon"
              type="button"
              aria-label="Close search"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </form>
          <button
            className="icon mobile"
            aria-label="Search"
            aria-expanded={open}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setOpen(!open)}
          >
            <Search />
          </button>
          {!isDemo && user?.role === 'admin' && (
            <Link className="icon" to="/admin" title="Admin console" aria-label="Admin console">
              <Shield />
            </Link>
          )}
          {!isDemo &&
            (user ? (
              <Link to="/account" title="Account settings" className="avatar">
                {user.name[0].toUpperCase()}
              </Link>
            ) : (
              <button className="btn primary login" onClick={() => auth('login')}>
                <UserRound size={17} />
                Sign in
              </button>
            ))}
        </div>
      </header>
      {!isDemo && offline && (
        <div className="notice">
          Offline preview · Showing sample titles. Sign-in requires the local server.
        </div>
      )}
      <main>{children}</main>
      <footer>
        <Brand />
        <span>Movie discovery for India</span>
        <Link to="/credits">Credits</Link>
      </footer>
      <nav className="bottom-nav">
        {nav}
        {!isDemo && (
          <NavLink to="/account">
            <UserRound size={20} />
            Account
          </NavLink>
        )}
      </nav>
    </>
  )
}
