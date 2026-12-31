import { Activity, SyncLog } from '../models/records.js'
import Movie, { visible } from '../models/Movie.js'
import User, { profile } from '../models/User.js'
import { config } from '../config/env.js'
export async function report(_req, res) {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const start = new Date(today - 6 * 86400000)
  const views = { $match: { kind: 'view' } }
  const rank = [{ $sort: { count: -1 } }, { $limit: 6 }]
  const [movies, users, plays, latest, sync, recent, [activity]] = await Promise.all([
    Movie.countDocuments(visible),
    User.countDocuments(),
    Activity.countDocuments({ kind: 'trailer' }),
    User.find().sort({ createdAt: -1 }).limit(5),
    SyncLog.findOne().sort({ createdAt: -1 }),
    Movie.find().sort({ createdAt: -1 }).limit(4),
    Activity.aggregate([
      {
        $facet: {
          days: [
            { $match: { createdAt: { $gte: start } } },
            {
              $group: {
                _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                count: { $sum: 1 },
              },
            },
          ],
          genres: [
            views,
            { $unwind: '$genres' },
            { $group: { _id: '$genres', count: { $sum: 1 } } },
            ...rank,
          ],
          top: [
            views,
            { $group: { _id: '$movie', count: { $sum: 1 } } },
            ...rank,
            { $lookup: { from: 'movies', localField: '_id', foreignField: '_id', as: 'movie' } },
            { $project: { count: 1, _id: { $first: '$movie.title' } } },
          ],
        },
      },
    ]),
  ])
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10)
    return { day, count: activity.days.find((d) => d._id === day)?.count || 0 }
  })
  res.json({
    movies,
    users,
    plays,
    recent,
    latest: latest.map(profile),
    sync,
    live: config.live,
    activity: { ...activity, days },
  })
}
