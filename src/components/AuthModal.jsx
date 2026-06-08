import { useState } from 'react'
import { FaArrowRight, FaXmark } from 'react-icons/fa6'
import { apiFetch, setToken } from '../api/client'

function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const isRegister = mode === 'register'

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const payload = isRegister
        ? form
        : { email: form.email, password: form.password }

      const data = await apiFetch(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setToken(data.token)
      onAuth(data.user)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur">
      <section className="glass-panel w-full max-w-md rounded-[2rem] p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-amber-300">CineFlow Account</p>
            <h2 className="text-2xl font-black">{isRegister ? 'Create account' : 'Welcome back'}</h2>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-full bg-white text-black" onClick={onClose}>
            <FaXmark />
          </button>
        </div>

        <form className="grid gap-3" onSubmit={handleSubmit}>
          {isRegister && (
            <input
              className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 outline-none"
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={updateField}
            />
          )}
          <input
            className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 outline-none"
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={updateField}
          />
          <input
            className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 outline-none"
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={updateField}
          />

          {error && <p className="rounded-2xl bg-red-500/20 px-4 py-3 text-sm font-bold text-red-100">{error}</p>}

          <button className="mt-2 flex items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 font-black text-black" disabled={isLoading}>
            {isLoading ? 'Working...' : isRegister ? 'Register' : 'Login'}
            <FaArrowRight />
          </button>
        </form>

        <button
          className="mt-5 w-full text-sm font-bold text-white/70"
          onClick={() => setMode(isRegister ? 'login' : 'register')}
        >
          {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
        </button>

        <p className="mt-4 rounded-2xl bg-white/10 p-3 text-xs font-bold text-white/60">
          Admin seed login: admin@cineflow.dev / Admin@12345
        </p>
      </section>
    </div>
  )
}

export default AuthModal
