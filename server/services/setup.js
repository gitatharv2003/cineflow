import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { config } from '../config/env.js'
import { movies, shelves } from '../../src/data/movies.js'
import User from '../models/User.js'
import Movie from '../models/Movie.js'
import { Watchlist, Collection } from '../models/records.js'

export async function migrate() {
  await Movie.updateMany(
    { genres: { $exists: false } },
    [{ $set: { genres: ['$genre'], source: 'manual' } }],
    { updatePipeline: true },
  )
  await User.updateMany(
    { email: 'admin@cineflow.dev', role: 'admin', verified: { $exists: false } },
    { $set: { suspended: true, verified: false } },
  )
  await User.updateMany({ verified: { $exists: false } }, { $set: { verified: true } })
  for await (const u of User.find({ 'watchlist.0': { $exists: true } }).cursor()) {
    for (const id of u.watchlist)
      await Watchlist.updateOne(
        { user: u.id, movie: id },
        { $setOnInsert: { user: u.id, movie: id } },
        { upsert: true },
      )
    await User.updateOne({ _id: u.id }, { $unset: { watchlist: 1 } })
  }
}
export async function seedDemo() {
  const ids = []
  await Movie.updateOne(
    {
      tmdbId: 791373,
      source: 'demo',
      trailerUrl: 'https://www.youtube.com/embed/vM-Bja2Gy04',
      overrides: { $ne: 'trailerUrl' },
    },
    { $set: { trailerUrl: movies[5].trailerUrl } },
  )
  const legacy = [
    'Oppenheimer',
    'Dune',
    'John Wick Chapter 4',
    'Barbie',
    'Kingdom of the Planet of Apes',
    "Zack Snyder's Justice League",
  ]
  for (const [i, entry] of movies.entries()) {
    const data = { ...entry }
    delete data.id
    const query = {
      $or: [
        { year: data.year, title: { $in: [data.title, legacy[i]].filter(Boolean) } },
        { source: 'demo', trailerUrl: data.trailerUrl },
      ],
    }
    const known = data.tmdbId && (await Movie.findOne({ tmdbId: data.tmdbId }))
    const movie =
      known ||
      (await Movie.findOneAndUpdate(
        query,
        { $setOnInsert: data },
        { upsert: true, returnDocument: 'after' },
      ))
    if (!movie.tmdbId && data.tmdbId && movie.trailerUrl === data.trailerUrl)
      await Movie.updateOne({ _id: movie.id }, { $set: { tmdbId: data.tmdbId } })
    ids.push(movie.id)
  }
  for (const [position, [key, title, indices]] of shelves.entries()) {
    await Collection.updateOne(
      { key },
      { $setOnInsert: { key, title, position, enabled: true, manual: false } },
      { upsert: true },
    )
    await Collection.updateOne(
      { key, manual: false },
      { $set: { title, position, items: indices.map((i) => ids[i]) } },
    )
  }
}
export async function provisionAdmin() {
  if (
    !config.provision ||
    !/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(config.mongo) ||
    (await User.exists({ role: 'admin', suspended: { $ne: true } }))
  )
    return
  const email = 'admin@cineflow.local'
  if (await User.exists({ email })) return
  await mkdir('.local', { recursive: true })
  const path = '.local/admin.txt'
  const generated = randomBytes(18).toString('base64url')
  try {
    await writeFile(path, 'Email: ' + email + '\nPassword: ' + generated + '\n', {
      flag: 'wx',
      mode: 0o600,
    })
  } catch (e) {
    if (e.code !== 'EEXIST') throw e
  }
  const password = (await readFile(path, 'utf8')).match(/Password: (\S{20,})/)?.[1]
  if (!password) throw new Error('Invalid local admin setup file')
  await User.create({ name: 'CineFlow Admin', email, password, role: 'admin', verified: true })
  console.log('Local admin created. Credentials are in .local/admin.txt')
}
