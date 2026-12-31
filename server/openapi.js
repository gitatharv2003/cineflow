import { z } from 'zod'
import { fields, update, row } from './validators/movie.js'
import { register, login, name, email, password, link } from './validators/account.js'
const paths = {}
function route(method, path, summary, schema, status = 200) {
  const parameters = Array.from(path.matchAll(/\{(\w+)\}/g), (m) => ({
    name: m[1],
    in: 'path',
    required: true,
    schema: { type: 'string' },
  }))
  if (method !== 'get')
    parameters.push({
      name: 'X-CineFlow',
      in: 'header',
      required: true,
      schema: { type: 'string', default: '1' },
    })
  if (
    ['/movies', '/movies/search', '/admin/movies', '/admin/users', '/admin/audit'].includes(path) &&
    method === 'get'
  )
    for (const field of ['search', 'page', 'genre', 'language', 'rating', 'year'])
      parameters.push({ name: field, in: 'query', schema: { type: 'string' } })
  const body = schema
    ? {
        required: true,
        content: { 'application/json': { schema: z.toJSONSchema(schema, { unrepresentable: 'any' }) } },
      }
    : undefined
  paths[path] ??= {}
  paths[path][method] = {
    summary,
    tags: [path.split('/')[1]],
    parameters,
    requestBody: body,
    responses: { [status]: { description: 'Success' }, default: { description: 'Error with message' } },
  }
}
for (const [path, summary] of Object.entries({
  'auth/me': 'Current user and login options',
  movies: 'Browse library',
  'movies/home': 'Published collections',
  'movies/search': 'Local and live movie search',
  'movies/{id}': 'Movie details',
  watchlist: 'Saved movies',
  history: 'Recently viewed',
  'admin/overview': 'Activity and stats',
  'admin/movies': 'Search including hidden movies',
  'admin/users': 'Find accounts',
  'admin/collections': 'All collections',
  'admin/sync': 'Sync reports',
  'admin/audit': 'Admin activity',
}))
  route('get', '/' + path, summary)
for (const [key, schema] of Object.entries({
  register,
  login,
  google: z.object({ credential: z.string() }),
  verify: z.object({ token: link }),
  resend: z.object({ email }),
  forgot: z.object({ email }),
  reset: z.object({ token: link, password }),
  logout: null,
  'logout-all': null,
}))
  route('post', '/auth/' + key, key, schema, key === 'register' ? 201 : 200)
route('patch', '/users/me', 'Change profile', z.object({ name }))
route(
  'post',
  '/movies/{id}/activity',
  'Log interaction',
  z.object({ kind: z.enum(['view', 'trailer']) }),
)
route('delete', '/history', 'Clear recent activity')
route('post', '/watchlist/{id}', 'Save a movie')
route('delete', '/watchlist/{id}', 'Remove saved movie')
route('patch', '/admin/users/{id}', 'Suspend or restore a user', z.object({ suspended: z.boolean() }))
route('post', '/admin/movies', 'Create movie', fields, 201)
route('post', '/admin/movies/import', 'Import by TMDB ID', z.object({ tmdbId: z.number() }))
route('patch', '/admin/movies/{id}', 'Edit, hide or restore', update)
route('put', '/admin/collections/{key}', 'Publish collection', row)
route('post', '/admin/sync', 'Start movie import', null, 202)
export const spec = {
  openapi: '3.1.0',
  info: {
    title: 'CineFlow API',
    version: '1.0.0',
    description:
      'Local API. Log in first for account and admin requests. Browser sessions use an HttpOnly cookie.',
  },
  servers: [{ url: '/api/v1' }],
  paths,
}
