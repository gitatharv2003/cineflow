import { FaListCheck, FaStar, FaTv } from 'react-icons/fa6'
import { MdMovieCreation } from 'react-icons/md'

function StatsBar({ movies, watchlistCount }) {
  const averageRating = (
    movies.reduce((total, movie) => total + movie.rating, 0) / movies.length
  ).toFixed(1)

  const stats = [
    { label: 'Movies', value: movies.length, Icon: MdMovieCreation },
    { label: 'Saved', value: watchlistCount, Icon: FaListCheck },
    { label: 'Avg Rating', value: averageRating, Icon: FaStar },
    { label: 'Streaming', value: 'Live', Icon: FaTv },
  ]

  return (
    <section className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, Icon }) => (
        <div key={label} className="glass-panel rounded-3xl p-5 transition hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-white/60">{label}</p>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-400 text-black shadow-lg shadow-amber-400/20">
              <Icon className="text-xl" />
            </span>
          </div>
          <p className="mt-4 text-3xl font-black">{value}</p>
        </div>
      ))}
    </section>
  )
}

export default StatsBar
