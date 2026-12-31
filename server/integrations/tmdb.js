import { setTimeout as sleep } from 'node:timers/promises'
import { config } from '../config/env.js'
import { fail } from '../utils/errors.js'
const date = (days) => new Date(Date.now() + 19800000 - days * 86400000).toISOString().slice(0, 10)
export const feeds = () => [
  ['trending', 'Trending Worldwide', 'trending/movie/week', {}],
  [
    'india',
    'Latest Releases in India',
    'discover/movie',
    {
      region: 'IN',
      'release_date.gte': date(89),
      'release_date.lte': date(0),
      with_release_type: '2|3|4',
    },
  ],
  ...Object.entries({
    hi: 'Bollywood Hits',
    en: 'Hollywood Hits',
    ta: 'Tamil Cinema',
    te: 'Telugu Cinema',
    ml: 'Malayalam Cinema',
    kn: 'Kannada Cinema',
  }).map(([lang, title]) => [
    lang,
    title,
    'discover/movie',
    {
      with_original_language: lang,
      ...(lang === 'en' ? { with_origin_country: 'US' } : {}),
      'primary_release_date.lte': date(0),
      sort_by: 'popularity.desc',
    },
  ]),
  ['rated', 'Top Rated Movies', 'movie/top_rated', {}],
]
export const tmdb = {
  async request(path, params = {}) {
    if (!config.live) fail(503, 'Live sync needs approved TMDB access and a server token.')
    const query = new URLSearchParams({ language: 'en-US', include_adult: 'false', ...params })
    for (let i = 0; i < 3; i++) {
      try {
        const response = await fetch('https://api.themoviedb.org/3/' + path + '?' + query, {
          headers: { Authorization: 'Bearer ' + process.env.TMDB_READ_TOKEN },
          signal: AbortSignal.timeout(8000),
        })
        if (response.ok) return await response.json()
        if (response.status < 500 && response.status !== 429)
          fail(502, 'TMDB request declined (' + response.status + ').')
        if (response.status === 429)
          await sleep(Math.min(30, Number(response.headers.get('retry-after')) || 2) * 1000)
      } catch (error) {
        if (error.public) throw error
      }
      if (i < 2) await sleep(500 * 2 ** i)
    }
    fail(502, 'TMDB is temporarily unavailable.')
  },
  async list(path, params = {}) {
    const data = await tmdb.request(path, params)
    return {
      ...data,
      results: data.results.filter((m) => !m.adult && m.release_date && m.release_date <= date(0)),
    }
  },
  async details(id) {
    const m = await tmdb.request('movie/' + id, { append_to_response: 'credits,videos,watch/providers' })
    if (m.adult || !m.title || !m.release_date || m.release_date > date(0))
      fail(404, 'Movie unavailable.')
    const india = m['watch/providers']?.results?.IN
    const providers = ['flatrate', 'free', 'ads', 'rent', 'buy'].flatMap((type) =>
      (india?.[type] || []).map((p) => ({ type, name: p.provider_name })),
    )
    const trailer = (videos) =>
      videos?.results?.find(
        (v) => v.official && v.site === 'YouTube' && v.type === 'Trailer' && /^[\w-]{11}$/.test(v.key),
      )
    let video = trailer(m.videos)
    if (!video && m.original_language !== 'en')
      video = trailer(await tmdb.request('movie/' + id + '/videos', { language: m.original_language }))
    const genres = m.genres.map((g) => g.name)
    return {
      tmdbId: m.id,
      title: m.title,
      year: +m.release_date.slice(0, 4),
      releaseDate: m.release_date,
      genres,
      genre: genres[0] || '',
      language: m.original_language,
      runtime: m.runtime ? [Math.floor(m.runtime / 60) + 'h', (m.runtime % 60) + 'm'].join(' ') : '',
      rating: m.vote_count ? Number(m.vote_average.toFixed(1)) : null,
      popularity: m.popularity,
      poster: m.poster_path ? 'https://image.tmdb.org/t/p/w500' + m.poster_path : '',
      backdrop: m.backdrop_path ? 'https://image.tmdb.org/t/p/w1280' + m.backdrop_path : '',
      description: m.overview || '',
      cast: m.credits?.cast?.slice(0, 8).map((c) => c.name) || [],
      trailerUrl: video ? 'https://www.youtube.com/embed/' + video.key : '',
      providers,
      watchUrl: india?.link?.startsWith('https://www.themoviedb.org/') ? india.link : '',
      source: 'tmdb',
    }
  },
}
