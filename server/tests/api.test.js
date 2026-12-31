import { before, after, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import request from 'supertest'
import { app } from '../app.js'
import { config } from '../config/env.js'
import { accounts } from '../integrations/accounts.js'
import { tmdb } from '../integrations/tmdb.js'
import { migrate, seedDemo } from '../services/setup.js'
import { startSync, importMovie } from '../jobs/sync.js'
import User from '../models/User.js'
import Movie from '../models/Movie.js'
import { Watchlist, Collection } from '../models/records.js'
const db = 'cineflow_test_' + randomUUID().replaceAll('-', '')
const uri = 'mongodb://127.0.0.1:27017/' + db
const agent = () => request.agent(app).set('X-CineFlow', '1')
const root = '/api/v1'
const admin = agent()
const mailbox = new Map()
let sample
const credentials = { email: 'viewer@example.com', password: 'first-test-password' }
before(async () => {
  config.live = false
  config.local = true
  config.google = ''
  accounts.send = async (email, kind, key) => mailbox.set(email + kind, key)
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 })
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()))
  await User.create({
    name: 'Local admin',
    email: 'test-admin@example.com',
    password: 'test-only-password',
    role: 'admin',
    verified: true,
  })
  await admin
    .post(root + '/auth/login')
    .send({ email: 'test-admin@example.com', password: 'test-only-password' })
    .expect(200)
  await seedDemo()
  sample = await Movie.findOne({ title: 'Dune' })
})
after(async () => {
  if (mongoose.connection.name === db && mongoose.connection.readyState === 1)
    await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
})
test('home features Ramayana and all five Avengers titles can be found and opened', async () => {
  const client = agent()
  const {
    body: { rows },
  } = await client.get(root + '/movies/home').expect(200)
  const first = rows.find((row) => row.key === 'hero').items[0]
  assert.equal(first.title, 'Ramayana Part 1')
  const {
    body: { movie },
  } = await client.get(root + '/movies/' + first.id).expect(200)
  assert.equal(movie.language, 'hi')
  const lineup = rows.find((row) => row.key === 'avengers').items
  const { body } = await client.get(root + '/movies/search?search=Avengers').expect(200)
  assert.equal(lineup.length, 5)
  assert.deepEqual(new Set(body.movies.map((m) => m.id)), new Set(lineup.map((m) => m.id)))
  for (const item of lineup) {
    const detail = await client.get(root + '/movies/' + item.id).expect(200)
    assert.match(detail.body.movie.trailerUrl, /^https:\/\/www\.youtube\.com\/embed\/[\w-]{11}$/)
  }
})
test('seed does not duplicate, migration keeps IDs and legacy saves', async () => {
  const count = await Movie.countDocuments()
  const { insertedId } = await Movie.collection.insertOne({
    title: 'Legacy title',
    year: 2020,
    genre: 'Adventure',
  })
  const { insertedId: user } = await User.collection.insertOne({
    email: 'legacy@example.com',
    name: 'Legacy',
    role: 'user',
    watchlist: [insertedId],
  })
  await migrate()
  await migrate()
  await seedDemo()
  assert.equal(await Movie.countDocuments(), count + 1)
  assert.deepEqual((await Movie.findById(insertedId)).genres.toObject(), ['Adventure'])
  assert.equal(await Watchlist.countDocuments({ user, movie: insertedId }), 1)
  assert.equal((await User.findById(user)).verified, true)
})
test('auth and origin protections, structured errors and documentation', async () => {
  await request(app).get('/api/health').expect(200)
  await request(app).get('/api/openapi.json').expect(200)
  await request(app)
    .post(root + '/auth/logout')
    .expect(403)
  await agent()
    .post(root + '/auth/logout')
    .set('Origin', 'https://invalid.example')
    .expect(403)
  await agent()
    .get(root + '/admin/users')
    .expect(401)
  await agent()
    .post(root + '/auth/register')
    .send({ ...credentials, name: 'User', role: 'admin' })
    .expect(400)
  await agent()
    .get(root + '/movies/search?rating=20')
    .expect(400)
  await agent()
    .get(root + '/movies/not-an-id')
    .expect(404)
})
test('verification, watchlist/history persistence, profile and reset revocation', async () => {
  const user = agent()
  const reg = await user
    .post(root + '/auth/register')
    .send({ ...credentials, name: 'Viewer' })
    .expect(201)
  assert.ok(!reg.body.token)
  await user
    .post(root + '/auth/login')
    .send(credentials)
    .expect(403)
  const token = mailbox.get(credentials.email + 'verify')
  await user
    .post(root + '/auth/verify')
    .send({ token })
    .expect(200)
  await user
    .post(root + '/auth/verify')
    .send({ token })
    .expect(400)
  const login = await user
    .post(root + '/auth/login')
    .send(credentials)
    .expect(200)
  assert.match(login.headers['set-cookie'][0], /HttpOnly/)
  assert.ok(!login.body.user.password)
  await user
    .patch(root + '/users/me')
    .send({ name: 'Viewer Two' })
    .expect(200)
  await user.get(root + '/admin/users').expect(403)
  await user.post(root + '/watchlist/' + sample.id).expect(200)
  await user.post(root + '/watchlist/' + sample.id).expect(200)
  for (const kind of ['view', 'trailer'])
    await user
      .post(root + '/movies/' + sample.id + '/activity')
      .send({ kind })
      .expect(200)
  await mongoose.disconnect()
  await mongoose.connect(uri)
  for (const name of ['/watchlist', '/history']) {
    const response = await user.get(root + name).expect(200)
    assert.equal(response.body.movies.length, 1)
    assert.equal(response.body.movies[0].id, sample.id)
  }
  await user.delete(root + '/watchlist/' + sample.id).expect(200)
  await user.delete(root + '/history').expect(200)
  await user
    .post(root + '/auth/forgot')
    .send({ email: credentials.email })
    .expect(200)
  const body = { token: mailbox.get(credentials.email + 'reset'), password: 'replacement-passphrase' }
  await user
    .post(root + '/auth/reset')
    .send(body)
    .expect(200)
  await user
    .post(root + '/auth/reset')
    .send(body)
    .expect(400)
  await user.get(root + '/watchlist').expect(401)
  await user
    .post(root + '/auth/login')
    .send(credentials)
    .expect(401)
  await user
    .post(root + '/auth/login')
    .send({ ...credentials, password: body.password })
    .expect(200)
})
test('Google adapter, suspension, logout everywhere and user isolation', async (t) => {
  const one = agent(),
    two = agent()
  await one
    .post(root + '/auth/google')
    .send({ credential: 'sample' })
    .expect(503)
  t.mock.method(accounts, 'google', async () => ({
    googleId: 'test-sub',
    email: 'google@example.com',
    name: 'Google user',
  }))
  const signIn = (u) => u.post(root + '/auth/google').send({ credential: 'sample' })
  const {
    body: { user },
  } = await signIn(one).expect(200)
  await signIn(two).expect(200)
  await one.post(root + '/auth/logout-all').expect(200)
  await two.get(root + '/history').expect(401)
  await signIn(one).expect(200)
  await admin
    .patch(root + '/admin/users/' + user.id)
    .send({ suspended: true })
    .expect(200)
  await signIn(two).expect(403)
  await one.get(root + '/history').expect(401)
  await admin
    .patch(root + '/admin/users/' + user.id)
    .send({ suspended: false })
    .expect(200)
  await one.get(root + '/history').expect(401)
  await signIn(two).expect(200)
  await two.post(root + '/auth/logout').expect(200)
  await two.get(root + '/watchlist').expect(401)
})
test('admin edits, hides and restores without losing saved links', async () => {
  const data = {
    title: 'Example',
    genres: ['Adventure'],
    cast: [],
    description: '',
    year: 2024,
    language: 'hi',
    trailerUrl: '',
    rating: 9,
    runtime: '',
    poster: '',
    backdrop: '',
  }
  const created = await admin
    .post(root + '/admin/movies')
    .send(data)
    .expect(201)
  const id = created.body.movie.id
  await admin.post(root + '/watchlist/' + id).expect(200)
  const row = { title: 'Our picks', position: 2, enabled: true, manual: true, items: [id] }
  await admin
    .put(root + '/admin/collections/custom')
    .send(row)
    .expect(200)
  await admin
    .patch(root + '/admin/movies/' + id)
    .send({ trailerUrl: 'https://fake.example/' })
    .expect(400)
  await admin
    .patch(root + '/admin/movies/' + id)
    .send({ hidden: true })
    .expect(200)
  await agent()
    .get(root + '/movies/' + id)
    .expect(404)
  assert.equal((await admin.get(root + '/watchlist')).body.movies.length, 0)
  assert.ok(!(await agent().get(root + '/movies/home')).body.rows.some((r) => r.key === 'custom'))
  await admin
    .patch(root + '/admin/movies/' + id)
    .send({ hidden: false })
    .expect(200)
  assert.equal((await admin.get(root + '/watchlist')).body.movies[0].id, id)
  const response = await agent()
    .get(root + '/movies/search?search=Exam&language=hi&genre=Adventure&rating=8&year=2024')
    .expect(200)
  assert.equal(response.body.total, 1)
  const overview = await admin.get(root + '/admin/overview').expect(200)
  assert.equal(overview.body.plays, 1)
  assert.equal(overview.body.activity.days.length, 7)
  assert.ok((await admin.get(root + '/admin/audit')).body.total >= 4)
})
test('API-disabled mode, duplicate prevention, feed failure and manual overrides', async (t) => {
  await admin.post(root + '/admin/sync').expect(503)
  config.live = true
  t.after(() => {
    config.live = false
  })
  const id = sample.tmdbId
  const feed = t.mock.method(tmdb, 'request', async (path) =>
    path.startsWith('movie/' + id)
      ? {
          id,
          title: 'Dune',
          genres: [{ name: 'Drama' }],
          release_date: '2021-10-22',
          original_language: 'en',
          backdrop_path: '/a.jpg',
          videos: {
            results: [{ site: 'YouTube', type: 'Trailer', key: 'n9xhJrPXop4', official: true }],
          },
          'watch/providers': {
            results: {
              IN: {
                rent: [{ provider_name: 'Example' }],
                link: 'https://www.themoviedb.org/movie/1/watch',
              },
            },
          },
        }
      : { results: [{ id, release_date: '2021-10-22' }] },
  )
  await admin
    .patch(root + '/admin/movies/' + sample.id)
    .send({ title: 'Admin title' })
    .expect(200)
  await importMovie(id)
  const run = startSync('test', true)
  await assert.rejects(startSync('test', true), /already running/)
  const log = await run
  assert.equal(log.status, 'success', JSON.stringify(log.issues))
  await startSync('test', true)
  assert.equal(await Movie.countDocuments({ tmdbId: id }), 1)
  const current = await Movie.findById(sample.id)
  assert.equal(current.title, 'Admin title')
  assert.equal(current.providers[0].type, 'rent')
  assert.equal(current.providers[0].name, 'Example')
  const trending = await Collection.findOne({ key: 'trending' })
  assert.equal(trending.items[0].toString(), sample.id)
  feed.mock.mockImplementation(async () => {
    throw new Error('unavailable')
  })
  const failed = await startSync('test', true)
  assert.equal(failed.status, 'failed')
  assert.deepEqual((await Collection.findOne({ key: 'trending' })).items, trending.items)
})
