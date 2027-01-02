import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { House, Compass, Bookmark, History, Search, UserRound, Shield, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Brand } from './Common'
import { useCine } from '../context'
import { isDemo } from '../api/client'
const links = [
  ['/', 'Home', House],
  ['/explore', 'Explore', Compass],
  ['/watchlist', 'Watchlist', Bookmark],
  ['/history', 'History', History],
]
const mobileLinks = isDemo ? links : [...links, ['/account', 'Account', UserRound]]

const glide = { duration: 460, easing: 'cubic-bezier(0.28, 0.32, 0.2, 1)' }
const center = (box) => box.left + box.width / 2

// Fixed controls use the layout viewport, which can extend below the visible screen.
function useMobileViewport() {
  useLayoutEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const root = document.documentElement
    function update() {
      const { width, height, offsetLeft, offsetTop } = viewport
      const bottom = Math.max(0, root.clientHeight - offsetTop - height)
      root.style.setProperty('--viewport-bottom', bottom + 'px')
      root.style.setProperty('--viewport-width', width + 'px')
      root.style.setProperty('--viewport-center', offsetLeft + width / 2 + 'px')
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      root.style.removeProperty('--viewport-bottom')
      root.style.removeProperty('--viewport-width')
      root.style.removeProperty('--viewport-center')
    }
  }, [])
}

// Sample the magnification once per slide so only transforms change during playback.
function zoomFrames(distance, travel, width, zoom) {
  const steps = 32
  return Array.from({ length: steps + 1 }, (_, step) => {
    const offset = (distance - travel * (step / steps)) / width
    const focus = Math.max(0, 1 - 1.6 * offset * offset)
    return `scale(${1 + zoom * focus * focus})`
  })
}

function Navigation({ className, items }) {
  const ref = useRef(null)
  const animations = useRef([])
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    const nav = ref.current
    const lens = nav.querySelector('.tab-lens')
    const tabs = Array.from(nav.querySelectorAll('a'))
    const active = nav.querySelector('a.active')
    // Capture the visible position before interrupting a previous slide.
    const start = lens.getBoundingClientRect()
    for (const animation of animations.current) animation.cancel()
    animations.current = []
    lens.hidden = !active
    if (!active) return

    const position = (animate = false) => {
      const bounds = nav.getBoundingClientRect()
      if (!bounds.width) return
      const boxes = tabs.map((link) => link.getBoundingClientRect())
      const target = boxes[tabs.indexOf(active)]
      const baseWidth = bounds.width / tabs.length
      const origin = bounds.left + nav.clientLeft
      const zoom = Number(getComputedStyle(nav).getPropertyValue('--magnification'))
      const transform = (box) =>
        `translate3d(${box.left - origin}px, 0, 0) scaleX(${box.width / baseWidth})`
      lens.style.width = baseWidth + 'px'
      lens.style.transform = transform(target)
      if (!animate || !start.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const travel = center(target) - center(start)
      const slide = lens.animate({ transform: [transform(start), transform(target)] }, glide)
      animations.current.push(slide)
      tabs.forEach((link, index) => {
        const distance = center(boxes[index]) - center(start)
        const frames = zoomFrames(distance, travel, baseWidth, zoom)
        if (frames.every((frame) => frame === 'scale(1)')) return
        const label = link.querySelector('.tab-label')
        animations.current.push(label.animate({ transform: frames }, glide))
      })
    }
    position(true)
    // Fonts and responsive icon changes can shift the links before the active one.
    const observer = new ResizeObserver(() => position())
    for (const link of tabs) observer.observe(link)
    return () => observer.disconnect()
  }, [pathname])

  return (
    <nav ref={ref} className={'tab-nav ' + className}>
      <span className="tab-lens" aria-hidden="true" />
      {items.map(([to, text, Icon]) => (
        <NavLink key={to} to={to}>
          <span className="tab-label">
            <Icon size={20} />
            {text}
          </span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function AppShell({ children }) {
  useMobileViewport()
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
  return (
    <>
      <header className={'bar ' + (pathname === '/' ? 'overlay' : '')}>
        <Brand />
        <Navigation className="desktop-nav" items={links} />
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
      <Navigation className="bottom-nav" items={mobileLinks} />
    </>
  )
}
