import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Film,
  Layers,
  Users,
  BarChart3,
  RefreshCw,
  ClipboardList,
  Settings,
  LogOut,
  ArrowUp,
  ArrowDown,
  Play,
  Plus,
  Search,
  Trash2,
  ChevronRight,
  EyeOff,
  Check,
} from 'lucide-react'
import { api, useData } from '../api/client'
import { useCine } from '../context'
import { Brand, Loader, Art, Dialog, Pager, Empty } from './Common'
import './admin.css'
const tabs = [
  ['overview', 'Dashboard', LayoutDashboard],
  ['movies', 'Movies', Film],
  ['collections', 'Collections', Layers],
  ['users', 'Users', Users],
  ['analytics', 'Analytics', BarChart3],
  ['sync', 'API Sync', RefreshCw],
  ['audit', 'Activity log', ClipboardList],
  ['settings', 'Settings', Settings],
]
const when = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never'
const pathFor = (key) => (key === 'overview' ? '/admin' : '/admin/' + key)
function Stats({ data, analytics }) {
  const { activity, latest, sync, recent } = data
  const max = Math.max(1, ...activity.days.map((d) => d.count))
  return (
    <>
      <div className="numbers">
        {[
          [Film, 'Visible movies', data.movies],
          [Users, 'Accounts', data.users],
          [Play, 'Trailer plays', data.plays],
        ].map(([Icon, title, value]) => (
          <div key={title} className="panel">
            <Icon />
            <span>{title}</span>
            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </div>
      <div className="panels">
        <section className="panel">
          <h2>Activity this week</h2>
          <p>Movie views and trailer plays · UTC</p>
          <div className="chart">
            {activity.days.map((d) => (
              <div key={d.day}>
                <b>{d.count}</b>
                <i style={{ height: (d.count / max) * 125 + 2 + 'px' }} />
                <small>
                  {new Date(d.day).toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' })}
                </small>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Catalog sync</h2>
          <div className="readout">
            <i className={data.live ? 'ok' : ''} />
            {data.live ? 'TMDB configured' : 'Local catalog'}
          </div>
          <h3>{sync?.status || 'No runs yet'}</h3>
          <p>{when(sync?.createdAt)}</p>
          <Link className="link" to="/admin/sync">
            View reports
            <ChevronRight size={16} />
          </Link>
        </section>
        {analytics ? (
          [
            ['top', 'Most viewed films'],
            ['genres', 'Genre views'],
          ].map(([type, name]) => (
            <section className="panel" key={type}>
              <h2>{name}</h2>
              {activity[type].length ? (
                activity[type].map((d) => (
                  <div className="line" key={d._id}>
                    <b>{d._id}</b>
                    <span>{d.count}</span>
                  </div>
                ))
              ) : (
                <p>No views yet.</p>
              )}
            </section>
          ))
        ) : (
          <>
            <section className="panel">
              <h2>Recently added</h2>
              {recent.map((m) => (
                <Link to={'/movie/' + m.id} className="line" key={m.id}>
                  <Art movie={m} />
                  <b>{m.title}</b>
                  <small>{m.year}</small>
                </Link>
              ))}
            </section>
            <section className="panel">
              <h2>Latest users</h2>
              {latest.map((u) => (
                <div key={u.id} className="line">
                  <span className="avatar">{u.name[0]}</span>
                  <b>{u.name}</b>
                  <small>{u.role}</small>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </>
  )
}
const defaults = {
  title: '',
  year: new Date().getFullYear(),
  genres: [],
  language: 'en',
  rating: null,
  runtime: '',
  poster: '',
  backdrop: '',
  description: '',
  trailerUrl: '',
  cast: [],
}
const labels = {
  title: 'Movie title',
  year: 'Release year',
  language: 'Language code (e.g. hi)',
  genres: 'Genres, comma separated',
  rating: 'Rating out of 10',
  runtime: 'Runtime',
  poster: 'Poster URL',
  backdrop: 'Backdrop URL',
  trailerUrl: 'YouTube trailer URL',
  cast: 'Cast, comma separated',
  description: 'Synopsis',
}
function MovieEditor({ value, close, save }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const payload = Object.fromEntries(new FormData(e.currentTarget))
    payload.year = Number(payload.year)
    payload.rating = payload.rating === '' ? null : Number(payload.rating)
    for (const field of ['genres', 'cast'])
      payload[field] = payload[field]
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    const id = payload.trailerUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|watch\?v=))([\w-]{11})/)
    if (id) payload.trailerUrl = 'https://www.youtube.com/embed/' + id[1]
    if (value.id)
      for (const key of Object.keys(payload))
        if (JSON.stringify(payload[key]) === JSON.stringify(value[key] ?? defaults[key]))
          delete payload[key]
    setBusy(true)
    try {
      await save('/movies' + (value.id ? '/' + value.id : ''), value.id ? 'PATCH' : 'POST', payload)
      close()
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <Dialog onClose={close} title="Movie editor" variant="editor">
      <h2>{value.id ? 'Edit movie' : 'New movie'}</h2>
      <form className="field-grid" onSubmit={submit}>
        {Object.entries(labels).map(([name, label]) => (
          <label
            key={name}
            className={['title', 'cast', 'trailerUrl', 'description'].includes(name) ? 'span' : ''}
          >
            {label}
            {name === 'description' ? (
              <textarea rows={3} name={name} defaultValue={value[name]} />
            ) : (
              <input
                name={name}
                defaultValue={
                  Array.isArray(value[name])
                    ? value[name].join(', ')
                    : (value[name] ?? defaults[name] ?? '')
                }
                required={['title', 'genres', 'language', 'year'].includes(name)}
                type={['year', 'rating'].includes(name) ? 'number' : 'text'}
                step={name === 'rating' ? '.1' : undefined}
              />
            )}
          </label>
        ))}
        {error && <p className="error span">{error}</p>}
        <button className="btn primary span" disabled={busy}>
          Save movie
        </button>
      </form>
    </Dialog>
  )
}
function RowEditor({ row, save, close }) {
  const [items, setItems] = useState(row.items || [])
  const [term, setTerm] = useState('')
  const [error, setError] = useState('')
  const { data } = useData('/admin/movies?search=' + encodeURIComponent(term))
  function move(i, dir) {
    const next = [...items]
    next.splice(i + dir, 0, ...next.splice(i, 1))
    setItems(next)
  }
  async function submit(e) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.currentTarget))
    const key = row.key || 'custom-' + Date.now()
    try {
      await save('/collections/' + key, 'PUT', {
        title: form.title,
        position: +form.position,
        items: items.map((m) => m.id),
        enabled: !!form.enabled,
        manual: !form.auto,
      })
      close()
    } catch (e) {
      setError(e.message)
    }
  }
  return (
    <Dialog onClose={close} title="Collection editor" variant="editor">
      <h2>{row.key === 'hero' ? 'Featured banner' : 'Edit collection'}</h2>
      <form className="stack" onSubmit={submit}>
        <div className="field-grid">
          <label>
            Title
            <input name="title" defaultValue={row.title} required />
          </label>
          <label>
            Display order
            <input
              name="position"
              type="number"
              required
              min={0}
              max={100}
              defaultValue={row.position ?? 10}
            />
          </label>
          <label className="tick">
            <input type="checkbox" name="enabled" defaultChecked={row.enabled !== false} />
            Published
          </label>
          {row.key && !row.key.startsWith('custom-') && (
            <label className="tick">
              <input type="checkbox" name="auto" />
              Replace from feed on next sync
            </label>
          )}
        </div>
        <div className="row-items">
          {items.map((m, i) => (
            <div className="line" key={m.id}>
              <Art movie={m} />
              <b>
                {m.title}
                {m.hidden ? ' (hidden)' : ''}
              </b>
              <button
                className="icon"
                type="button"
                disabled={!i}
                aria-label="Move up"
                onClick={() => move(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                className="icon"
                type="button"
                disabled={i === items.length - 1}
                aria-label="Move down"
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
              <button
                className="icon"
                type="button"
                aria-label={'Remove ' + m.title}
                onClick={() => setItems(items.filter((x) => x.id !== m.id))}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
        <input
          placeholder="Search catalog to add movies"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <div className="suggest">
          {data?.movies
            ?.filter((m) => !m.hidden && !items.some((x) => x.id === m.id))
            .map((m) => (
              <button type="button" key={m.id} onClick={() => setItems([...items, m])}>
                <Plus size={13} />
                {m.title}
              </button>
            ))}
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={!items.length}>
          Save collection
        </button>
      </form>
    </Dialog>
  )
}
function Panel({ tab }) {
  const { toast, googleClientId, live } = useCine()
  const [term, setTerm] = useState('')
  const [page, setPage] = useState(1)
  const [revision, refresh] = useState(0)
  const [editing, edit] = useState()
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setFilter(term.trim()), 260)
    return () => clearTimeout(t)
  }, [term])
  const path = tab === 'analytics' ? 'overview' : tab
  const { data, error } = useData(
    tab === 'settings'
      ? ''
      : '/admin/' + path + '?page=' + page + '&search=' + encodeURIComponent(filter),
    revision,
  )
  const running = data?.logs?.[0]?.status === 'running'
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => refresh((n) => n + 1), 4000)
    return () => clearTimeout(t)
  }, [running, revision])
  async function save(url, method, body) {
    const result = await api('/admin' + url, method, body)
    refresh((n) => n + 1)
    toast(url === '/sync' ? 'Sync started' : 'Changes saved')
    return result
  }
  async function action(...args) {
    setBusy(true)
    try {
      await save(...args)
    } catch (e) {
      toast(e.message)
    } finally {
      setBusy(false)
    }
  }
  if (tab === 'settings')
    return (
      <div className="panel">
        <h2>Local environment</h2>
        {Object.entries({
          'Movie feed': live ? 'TMDB enabled' : 'Local catalog',
          'Google sign-in': googleClientId ? 'Configured' : 'Client ID required',
          'Email testing': 'Mailpit · localhost:8025',
          'Catalog refresh': 'Every 12 hours when enabled',
        }).map(([title, value]) => (
          <div key={title} className="line">
            <b>{title}</b>
            {value}
          </div>
        ))}
        <div className="actions">
          <a className="link" href="/api/docs/" target="_blank" rel="noreferrer">
            API documentation
          </a>
          <Link className="link" to="/account">
            Profile settings
          </Link>
        </div>
      </div>
    )
  if (error)
    return (
      <Empty title={error}>
        <button className="btn secondary" onClick={() => refresh((n) => n + 1)}>
          Retry
        </button>
      </Empty>
    )
  const collection = tab === 'collections'
  return (
    <>
      {['movies', 'users'].includes(tab) && (
        <div className="filters">
          <label className="search-box">
            <Search />
            <input
              placeholder={tab === 'movies' ? 'Search movies' : 'Search by name or email'}
              value={term}
              onChange={(e) => {
                setTerm(e.target.value)
                setPage(1)
              }}
            />
          </label>
          {tab === 'movies' && (
            <button className="btn primary" onClick={() => edit(defaults)}>
              <Plus size={18} />
              Add movie
            </button>
          )}
        </div>
      )}
      {editing &&
        (collection ? (
          <RowEditor row={editing} close={() => edit(null)} save={save} />
        ) : (
          <MovieEditor value={editing} close={() => edit(null)} save={save} />
        ))}
      {!data ? (
        <Loader />
      ) : tab === 'overview' || tab === 'analytics' ? (
        <Stats data={data} analytics={tab === 'analytics'} />
      ) : (
        <section className="panel">
          {tab === 'movies' && (
            <>
              {live && (
                <form
                  className="filters"
                  onSubmit={(e) => {
                    e.preventDefault()
                    action('/movies/import', 'POST', { tmdbId: Number(e.target.elements.id.value) })
                  }}
                >
                  <input type="number" name="id" placeholder="TMDB ID" min="1" required />
                  <button className="btn secondary" disabled={busy}>
                    Import movie
                  </button>
                </form>
              )}
              {[...data.movies, ...(data.remote || [])].map((m) => (
                <div className="line" key={m.id}>
                  <Art movie={m} />
                  <b>
                    {m.title}
                    <small>
                      {m.year} · {m.source || 'TMDB'} {m.hidden ? ' · Hidden' : ''}
                    </small>
                  </b>
                  {m.source ? (
                    <>
                      <button onClick={() => edit(m)}>Edit</button>
                      <button
                        disabled={busy}
                        onClick={() => action('/movies/' + m.id, 'PATCH', { hidden: !m.hidden })}
                      >
                        {m.hidden ? <Check /> : <EyeOff />}
                        {m.hidden ? 'Restore' : 'Hide'}
                      </button>
                    </>
                  ) : (
                    <button
                      disabled={busy}
                      onClick={() => action('/movies/import', 'POST', { tmdbId: m.tmdbId })}
                    >
                      Import
                    </button>
                  )}
                </div>
              ))}
              {data.warning && <p>{data.warning}</p>}
            </>
          )}
          {tab === 'users' &&
            data.users.map((u) => (
              <div className="line" key={u.id}>
                <span className="avatar">{u.name[0]}</span>
                <b>
                  {u.name}
                  <small>
                    {u.email} · {u.verified ? 'Verified' : 'Unverified'}
                  </small>
                </b>
                <span>{u.suspended ? 'Suspended' : u.role}</span>
                {u.role !== 'admin' && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (confirm((u.suspended ? 'Reactivate ' : 'Suspend ') + u.email + '?'))
                        action('/users/' + u.id, 'PATCH', { suspended: !u.suspended })
                    }}
                  >
                    {u.suspended ? 'Reactivate' : 'Suspend'}
                  </button>
                )}
              </div>
            ))}
          {collection && (
            <>
              <button className="btn primary" onClick={() => edit({})}>
                <Plus />
                New collection
              </button>
              {!data.rows.some((r) => r.key === 'hero') && (
                <button
                  className="btn secondary"
                  onClick={() => edit({ key: 'hero', title: 'Spotlight', position: 0 })}
                >
                  Set featured banner
                </button>
              )}
              {data.rows.map((r) => (
                <div key={r.key} className="line">
                  <Layers />
                  <b>
                    {r.title}
                    <small>
                      {r.key === 'hero' ? 'Featured banner · ' : ''}
                      {r.items.length} titles · {r.manual ? 'Manual' : 'Feed'} ·{' '}
                      {r.enabled ? 'Published' : 'Hidden'}
                    </small>
                  </b>
                  <button onClick={() => edit(r)}>Manage</button>
                </div>
              ))}
            </>
          )}
          {tab === 'sync' && (
            <>
              <h2>Movie feed</h2>
              <p>
                {data.live
                  ? 'TMDB · Automatic refresh every 12 hours'
                  : 'Local catalog active. Commercial TMDB approval and a read token are needed to sync.'}
              </p>
              <button
                className="btn primary"
                disabled={!data.live || running || busy}
                onClick={() => action('/sync', 'POST')}
              >
                <RefreshCw size={17} />
                {running ? 'Syncing…' : 'Sync now'}
              </button>
              {!data.logs.length && <p>No sync runs yet.</p>}
              {data.logs.map((log) => (
                <div className="line" key={log._id}>
                  <b>
                    {log.status} · {log.trigger}
                    <small>
                      {when(log.createdAt)} · {log.added} added · {log.updated} updated
                    </small>
                    {log.issues?.length > 0 && (
                      <details>
                        <summary>{log.issues.length} issues</summary>
                        {log.issues.map((t, i) => (
                          <small key={i}>{t}</small>
                        ))}
                      </details>
                    )}
                  </b>
                </div>
              ))}
            </>
          )}
          {tab === 'audit' &&
            data.entries.map((entry) => (
              <div className="line" key={entry._id}>
                <b>
                  {entry.action} · {entry.target}
                  <small>{entry.actor}</small>
                </b>
                <small>{when(entry.createdAt)}</small>
              </div>
            ))}
          {data.total === 0 && !data.remote?.length && <p>No matching records.</p>}
          {data.total != null && (
            <Pager page={page} total={data.total} more={data.more} onPage={setPage} />
          )}
        </section>
      )}
    </>
  )
}
export default function AdminDashboard() {
  const { user, logout } = useCine()
  const { pathname } = useLocation()
  const [key, title] = tabs.find(([k]) => pathFor(k) === pathname) || tabs[0]
  return (
    <div className="admin">
      <aside>
        <Brand />
        <small>ADMIN CONSOLE</small>
        <nav>
          {tabs.map(([k, t, Icon]) => (
            <NavLink end key={k} to={pathFor(k)}>
              <Icon size={18} />
              {t}
            </NavLink>
          ))}
        </nav>
        <button className="link" onClick={() => logout(false)}>
          <LogOut size={16} />
          Sign out
        </button>
      </aside>
      <main>
        <div className="admin-heading">
          <h1>{title}</h1>
          <div className="actions">
            <Link to="/">View site</Link>
            <Link className="avatar" to="/account">
              {user.name[0]}
            </Link>
          </div>
        </div>
        <Panel key={key} tab={key} />
      </main>
    </div>
  )
}
