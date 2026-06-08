import { useState } from 'react'
import { FaBell, FaClapperboard, FaMagnifyingGlass, FaRightFromBracket, FaUser, FaXmark } from 'react-icons/fa6'
import { HiMenuAlt2 } from 'react-icons/hi'
import { appBackground } from '../data/movies'
import Sidebar from './Sidebar'

function AppShell({
  children,
  searchText,
  setSearchText,
  user,
  currentView,
  setCurrentView,
  onAuthClick,
  onLogout,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <main
      className="min-h-screen bg-cover bg-fixed bg-center p-4 text-white sm:p-6"
      style={{ backgroundImage: `url(${appBackground})` }}
    >
      <div className="fixed inset-0 bg-black/72"></div>
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.28),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.2),transparent_36%)]"></div>

      <div className="relative mx-auto flex max-w-7xl gap-6">
        <Sidebar user={user} currentView={currentView} setCurrentView={setCurrentView} />

        {isMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              className="absolute inset-0 bg-black/60"
              onClick={() => setIsMenuOpen(false)}
              aria-label="Close menu"
            ></button>
            <div className="glass-panel absolute bottom-0 left-0 right-0 rounded-t-3xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-black">Navigation</p>
                <button
                  className="grid h-10 w-10 place-items-center rounded-full bg-white text-black transition hover:scale-105"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <FaXmark className="text-lg" />
                </button>
              </div>
              <Sidebar
                variant="drawer"
                user={user}
                currentView={currentView}
                setCurrentView={setCurrentView}
                onItemClick={() => setIsMenuOpen(false)}
              />
            </div>
          </div>
        )}

        <section className="min-w-0 flex-1">
          <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                className="grid h-11 w-11 place-items-center rounded-full bg-amber-400 text-black shadow-lg shadow-amber-400/20 lg:hidden"
                onClick={() => setIsMenuOpen(true)}
              >
                <HiMenuAlt2 className="text-2xl" />
              </button>
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <FaClapperboard className="icon-glow text-base" />
                  CineFlow Pro
                </p>
                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Your cinematic control room
                </h1>
              </div>
            </div>

            <div className="flex w-full items-center gap-3 sm:w-auto">
              <label className="glass-panel flex h-12 flex-1 items-center gap-3 rounded-full px-4 sm:w-72">
                <FaMagnifyingGlass className="text-sm text-amber-200" />
                <input
                  className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-white/55"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search movies"
                />
              </label>
              <button className="relative grid h-12 w-12 place-items-center rounded-full bg-white text-black shadow-xl transition hover:scale-105">
                <FaBell className="text-lg" />
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-amber-400"></span>
              </button>
              {user ? (
                <div className="flex items-center gap-2 rounded-full bg-white/10 p-1">
                  <button
                    className="flex h-11 items-center gap-2 rounded-full px-4 text-sm font-black"
                    onClick={() => setCurrentView(user.role === 'admin' ? 'admin' : 'home')}
                  >
                    <FaUser className="text-amber-300" />
                    {user.role === 'admin' ? 'Admin' : user.name}
                  </button>
                  <button
                    className="grid h-11 w-11 place-items-center rounded-full bg-white text-black"
                    onClick={onLogout}
                    title="Logout"
                  >
                    <FaRightFromBracket />
                  </button>
                </div>
              ) : (
                <button
                  className="rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-black shadow-lg shadow-amber-400/20"
                  onClick={onAuthClick}
                >
                  Login
                </button>
              )}
            </div>
          </header>

          {children}
        </section>
      </div>
    </main>
  )
}

export default AppShell
