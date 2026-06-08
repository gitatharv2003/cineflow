import { FaCompass, FaDownload, FaHeart, FaHouse, FaRegClock, FaStar, FaUserShield } from 'react-icons/fa6'
import { IoSettingsSharp } from 'react-icons/io5'

const baseItems = [
  { label: 'Home', Icon: FaHouse, view: 'home' },
  { label: 'Discover', Icon: FaCompass, view: 'discover' },
  { label: 'Favorites', Icon: FaHeart, view: 'favorites' },
  { label: 'Downloads', Icon: FaDownload, view: 'downloads' },
  { label: 'History', Icon: FaRegClock, view: 'history' },
  { label: 'Settings', Icon: IoSettingsSharp, view: 'settings' },
]

function Sidebar({ variant = 'rail', user, currentView = 'home', setCurrentView = () => {}, onItemClick }) {
  const menuItems =
    user?.role === 'admin'
      ? [...baseItems, { label: 'Admin', Icon: FaUserShield, view: 'admin' }]
      : baseItems

  function handleClick(item) {
    setCurrentView(item.view)
    onItemClick?.()
  }

  function isActive(item) {
    return currentView === item.view
  }

  if (variant === 'drawer') {
    return (
      <nav className="grid gap-2">
        {menuItems.map((item) => (
          <button
            key={item.label}
            className={
              isActive(item)
                ? 'flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-sm font-bold text-black'
                : 'flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition hover:bg-white/12'
            }
            onClick={() => handleClick(item)}
          >
            <item.Icon className={currentView === item.view ? 'text-xl text-black' : 'text-xl text-amber-300'} />
            {item.label}
          </button>
        ))}
      </nav>
    )
  }

  return (
    <aside className="glass-panel sticky top-6 hidden h-[calc(100vh-48px)] w-20 shrink-0 rounded-[2rem] p-3 lg:block">
      <div className="grid h-12 place-items-center rounded-2xl bg-amber-400 text-black">
        <FaStar className="text-xl" />
      </div>

      <nav className="mt-8 grid gap-4">
        {menuItems.map((item, index) => (
          <button
            key={item.label}
            className={
              isActive(item)
                ? 'grid h-12 place-items-center rounded-2xl bg-white text-black'
                : 'grid h-12 place-items-center rounded-2xl text-white/75 transition hover:bg-white/12 hover:text-white'
            }
            title={item.label}
            onClick={() => handleClick(item)}
          >
            <item.Icon className="text-xl" />
          </button>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
