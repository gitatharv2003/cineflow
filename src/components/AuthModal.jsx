import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { LogOut, Shield, UserRound } from 'lucide-react'
import { Dialog, Brand } from './Common'
import { useCine } from '../context'
import { api } from '../api/client'
const titles = {
  login: 'Welcome back',
  register: 'Create an account',
  resend: 'Verify your email',
  forgot: 'Forgot password?',
  reset: 'Choose a new password',
  verify: 'Confirm your email',
}
const submitText = {
  login: 'Sign in',
  register: 'Create account',
  resend: 'Resend verification',
  forgot: 'Send reset link',
  reset: 'Update password',
  verify: 'Verify email',
}
function GoogleButton({ clientId, onResult }) {
  const wrapper = useRef(null)
  const callback = useRef(onResult)
  useEffect(() => {
    callback.current = onResult
  })
  useEffect(() => {
    if (!clientId) return
    const node = wrapper.current
    function render() {
      if (!node.isConnected) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (event) => callback.current(event.credential),
      })
      window.google.accounts.id.renderButton(node, {
        theme: 'filled_black',
        size: 'large',
        width: Math.min(node.clientWidth, 350),
      })
    }
    if (window.google?.accounts?.id) {
      render()
      return
    }
    let script = document.querySelector('#gsi')
    if (!script) {
      script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.id = 'gsi'
      document.head.appendChild(script)
    }
    script.addEventListener('load', render)
    return () => script.removeEventListener('load', render)
  }, [clientId])
  return clientId ? <div ref={wrapper} className="google" /> : null
}
function Form({ initial, onClose }) {
  const { signedIn, googleClientId } = useCine()
  const [mode, setMode] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const { hash } = useLocation()
  const signing = mode === 'login' || mode === 'register'
  const switchMode = (m) => {
    setMode(m)
    setError('')
    setMessage('')
  }
  async function send(type, body) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await api('/auth/' + type, 'POST', body)
      if (result.user) {
        signedIn(result.user)
        onClose()
      } else {
        setMessage(result.message)
        setMode('login')
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    if (['reset', 'verify'].includes(mode)) body.token = hash.slice(1)
    send(mode, body)
  }
  return (
    <div className="auth-form">
      <Brand />
      <h2>{titles[mode]}</h2>
      <form key={mode} className="stack" onSubmit={submit}>
        {mode === 'register' && (
          <label>
            Name
            <input name="name" autoComplete="name" maxLength="60" required />
          </label>
        )}
        {!['verify', 'reset'].includes(mode) && (
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required />
          </label>
        )}
        {(signing || mode === 'reset') && (
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'login' ? 1 : 8}
              placeholder={mode === 'login' ? '' : 'At least 8 characters'}
              required
            />
          </label>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="success">
            {message}
          </p>
        )}
        <button className="btn primary" disabled={busy}>
          {busy ? 'Please wait…' : submitText[mode]}
        </button>
      </form>
      {signing && (
        <GoogleButton
          clientId={googleClientId}
          onResult={(credential) => send('google', { credential })}
        />
      )}
      <div className="auth-links">
        {mode === 'login' && (
          <>
            <button onClick={() => switchMode('forgot')}>Forgot password?</button>
            <button onClick={() => switchMode('resend')}>Resend verification</button>
          </>
        )}
        <button onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Create an account' : 'Back to sign in'}
        </button>
      </div>
    </div>
  )
}
export function LinkPage({ mode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (
    <div className="page">
      <Form
        key={mode}
        initial={mode}
        onClose={() => {
          if (!pathname.startsWith('/admin')) navigate('/', { replace: true })
        }}
      />
    </div>
  )
}
export default function AuthModal({ mode, onClose }) {
  return (
    <Dialog title={titles[mode]} onClose={onClose}>
      <Form initial={mode} onClose={onClose} />
    </Dialog>
  )
}
export function Account() {
  const { user, logout, signedIn, toast } = useCine()
  if (!user) return <LinkPage mode="login" />
  async function save(e) {
    e.preventDefault()
    try {
      const result = await api('/users/me', 'PATCH', { name: e.currentTarget.elements.name.value })
      signedIn(result.user)
      toast('Profile updated')
    } catch (e) {
      toast(e.message)
    }
  }
  return (
    <div className="page">
      <div className="auth-form stack">
        <UserRound />
        <h2>Account</h2>
        <p>{user.email}</p>
        <form className="stack" onSubmit={save}>
          <label>
            Display name
            <input name="name" maxLength={60} required defaultValue={user.name} />
          </label>
          <button className="btn secondary">Save changes</button>
        </form>
        {user.role === 'admin' && (
          <Link className="btn primary" to="/admin">
            <Shield size={18} />
            Admin console
          </Link>
        )}
        <button className="btn secondary" onClick={() => logout(false)}>
          <LogOut size={17} />
          Sign out
        </button>
        <button className="link" onClick={() => logout(true)}>
          Sign out everywhere
        </button>
      </div>
    </div>
  )
}
