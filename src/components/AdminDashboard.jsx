import { useEffect, useState } from 'react'
import { FaPen, FaPlus, FaTrash, FaUsers } from 'react-icons/fa6'
import { apiFetch } from '../api/client'

const emptyMovie = {
  title: '',
  year: 2026,
  genre: 'Action',
  runtime: '1h 30m',
  rating: 7,
  quality: 'HD',
  poster: '',
  backdrop: '',
  trailerUrl: '',
  description: '',
}

function AdminDashboard({ movies, onMoviesChanged }) {
  const [form, setForm] = useState(emptyMovie)
  const [editingId, setEditingId] = useState(null)
  const [users, setUsers] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    apiFetch('/admin/users')
      .then((data) => setUsers(data.users))
      .catch((err) => setMessage(err.message))
  }, [])

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function editMovie(movie) {
    setEditingId(movie.id)
    setForm({
      title: movie.title,
      year: movie.year,
      genre: movie.genre,
      runtime: movie.runtime,
      rating: movie.rating,
      quality: movie.quality,
      poster: movie.poster,
      backdrop: movie.backdrop,
      trailerUrl: movie.trailerUrl || movie.video || '',
      description: movie.description,
    })
  }

  async function saveMovie(event) {
    event.preventDefault()
    setMessage('')

    const payload = {
      ...form,
      year: Number(form.year),
      rating: Number(form.rating),
    }

    try {
      if (editingId) {
        await apiFetch(`/admin/movies/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        setMessage('Movie updated')
      } else {
        await apiFetch('/admin/movies', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setMessage('Movie created')
      }

      setForm(emptyMovie)
      setEditingId(null)
      onMoviesChanged()
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function deleteMovie(movieId) {
    setMessage('')

    try {
      await apiFetch(`/admin/movies/${movieId}`, { method: 'DELETE' })
      setMessage('Movie deleted')
      onMoviesChanged()
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="glass-panel rounded-[2rem] p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-amber-300">Admin</p>
            <h2 className="text-2xl font-black">Movie catalog</h2>
          </div>
          <span className="rounded-full bg-amber-400 px-4 py-2 text-sm font-black text-black">
            {movies.length} movies
          </span>
        </div>

        <div className="grid gap-3">
          {movies.map((movie) => (
            <div key={movie.id} className="flex flex-wrap items-center gap-3 rounded-3xl bg-white/10 p-3">
              <img className="h-20 w-14 rounded-xl object-cover" src={movie.poster} alt={movie.title} />
              <div className="min-w-0 flex-1">
                <p className="font-black">{movie.title}</p>
                <p className="text-sm font-bold text-white/55">{movie.genre} / {movie.year}</p>
              </div>
              <button className="grid h-10 w-10 place-items-center rounded-full bg-white text-black" onClick={() => editMovie(movie)}>
                <FaPen />
              </button>
              <button className="grid h-10 w-10 place-items-center rounded-full bg-red-500 text-white" onClick={() => deleteMovie(movie.id)}>
                <FaTrash />
              </button>
            </div>
          ))}
        </div>
      </div>

      <aside className="grid gap-5">
        <form className="glass-panel grid gap-3 rounded-[2rem] p-5" onSubmit={saveMovie}>
          <div>
            <p className="text-sm font-bold text-amber-300">{editingId ? 'Edit movie' : 'Create movie'}</p>
            <h2 className="text-2xl font-black">Movie form</h2>
          </div>

          {['title', 'genre', 'runtime', 'quality', 'poster', 'backdrop', 'trailerUrl'].map((field) => (
            <input
              key={field}
              className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm outline-none"
              name={field}
              placeholder={field}
              value={form[field]}
              onChange={updateField}
            />
          ))}

          <div className="grid grid-cols-2 gap-3">
            <input className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm outline-none" name="year" type="number" value={form.year} onChange={updateField} />
            <input className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm outline-none" name="rating" type="number" step="0.1" value={form.rating} onChange={updateField} />
          </div>

          <textarea
            className="min-h-28 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm outline-none"
            name="description"
            placeholder="description"
            value={form.description}
            onChange={updateField}
          ></textarea>

          {message && <p className="rounded-2xl bg-white/10 p-3 text-sm font-bold text-white/70">{message}</p>}

          <button className="flex items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 font-black text-black">
            <FaPlus />
            {editingId ? 'Update movie' : 'Create movie'}
          </button>
        </form>

        <div className="glass-panel rounded-[2rem] p-5">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-300">
            <FaUsers />
            Users
          </p>
          <div className="grid gap-2">
            {users.map((user) => (
              <div key={user._id || user.id} className="rounded-2xl bg-white/10 p-3">
                <p className="font-black">{user.name}</p>
                <p className="text-xs font-bold text-white/55">{user.email} / {user.role}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </section>
  )
}

export default AdminDashboard
