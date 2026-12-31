import { tmdb, feeds } from '../integrations/tmdb.js'
import { config } from '../config/env.js'
import Movie from '../models/Movie.js'
import { SyncLog, Collection } from '../models/records.js'
import { fail } from '../utils/errors.js'
const interval = 12 * 3600000
let running = false
export async function importMovie(id) {
  const data = await tmdb.details(id)
  let existing = await Movie.findOne({ tmdbId: id })
  if (!existing)
    existing = await Movie.findOne({
      source: 'demo',
      title: data.title,
      year: data.year,
      tmdbId: { $exists: false },
    })
  for (const field of existing?.overrides || []) delete data[field]
  const movie = await Movie.findOneAndUpdate(
    existing ? { _id: existing.id } : { tmdbId: id },
    { $set: data },
    { upsert: true, returnDocument: 'after' },
  )
  return { movie, added: !existing }
}
async function run(log) {
  const fetched = new Map()
  let featured = []
  try {
    for (const [pos, [key, title, path, params]] of feeds().entries()) {
      try {
        const results = []
        for (let page = 1; page <= 3 && results.length < 20; page++) {
          const batch = await tmdb.list(path, { ...params, page })
          results.push(...batch.results)
          if (!(batch.total_pages > page)) break
        }
        if (!results.length) {
          log.issues.push(title + ' had no available releases')
          continue
        }
        const items = []
        for (const { id } of results.slice(0, 20)) {
          try {
            if (!fetched.has(id)) {
              const { movie, added } = await importMovie(id)
              fetched.set(id, movie)
              log[added ? 'added' : 'updated']++
            }
            const movie = fetched.get(id)
            items.push(movie.id)
            if (key === 'trending' && !movie.hidden && movie.backdrop && featured.length < 5)
              featured.push(movie.id)
          } catch (err) {
            log.issues.push('Movie ' + id + ' — ' + (err.public ? err.message : 'Import failed'))
          }
        }
        if (items.length === Math.min(20, results.length)) await updateRow(key, title, items, pos + 1)
      } catch (err) {
        log.issues.push(title + ' — ' + (err.public ? err.message : 'Update failed'))
      }
      await log.save()
    }
    if (featured.length) await updateRow('hero', 'Spotlight', featured, 0)
    log.status = log.issues.length ? (fetched.size ? 'partial' : 'failed') : 'success'
  } catch {
    log.status = 'failed'
    log.issues.push('Catalog sync interrupted')
  } finally {
    log.finishedAt = new Date()
    await log.save()
  }
}
async function updateRow(key, title, items, position) {
  await Collection.updateOne(
    { key },
    { $setOnInsert: { key, title, position, enabled: true, manual: false } },
    { upsert: true },
  )
  await Collection.updateOne({ key, manual: { $ne: true } }, { $set: { items } })
}
export async function startSync(trigger, wait = false) {
  if (!config.live) fail(503, 'Configure commercial TMDB access to enable sync.')
  if (running) fail(409, 'Sync is already running.')
  running = true
  try {
    const log = await SyncLog.create({ trigger, status: 'running' })
    const task = run(log).finally(() => {
      running = false
    })
    if (wait) await task
    else task.catch(() => console.error('Unable to finish catalog sync'))
    return log
  } catch (e) {
    running = false
    throw e
  }
}
export async function schedule() {
  if (!config.live) return
  await SyncLog.updateMany(
    { status: 'running' },
    { $set: { status: 'failed', finishedAt: new Date(), issues: ['Server restarted'] } },
  )
  async function check() {
    try {
      const last = await SyncLog.findOne().sort({ createdAt: -1 })
      if (!running && (!last || Date.now() - last.createdAt.getTime() >= interval))
        await startSync('scheduled')
    } catch {
      console.warn('Unable to schedule sync')
    }
  }
  await check()
  setInterval(check, 60000).unref()
}
