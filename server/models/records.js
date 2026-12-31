import mongoose from 'mongoose'
const { Schema, model } = mongoose
const user = { type: Schema.Types.ObjectId, ref: 'User', required: true }
const movie = { type: Schema.Types.ObjectId, ref: 'Movie', required: true }
export const Session = model(
  'Session',
  new Schema({
    _id: String,
    user,
    authVersion: Number,
    expires: { type: Date, expires: 0 },
  }),
)
const saved = new Schema({ user, movie }, { timestamps: true })
saved.index({ user: 1, movie: 1 }, { unique: true })
export const Watchlist = model('Watchlist', saved)
const history = new Schema({ user, movie }, { timestamps: true })
history.index({ user: 1, movie: 1 }, { unique: true })
export const History = model('History', history, 'history')
const event = new Schema(
  { movie, kind: { type: String, enum: ['view', 'trailer'] }, genres: [String] },
  { timestamps: true },
)
event.index({ createdAt: -1, kind: 1 })
export const Activity = model('Activity', event)
export const Collection = model(
  'Collection',
  new Schema(
    {
      key: { type: String, unique: true },
      title: String,
      items: [movie],
      position: Number,
      manual: Boolean,
      enabled: Boolean,
    },
    { timestamps: true },
  ),
  'collections',
)
export const SyncLog = model(
  'SyncLog',
  new Schema(
    {
      status: String,
      trigger: String,
      added: { type: Number, default: 0 },
      updated: { type: Number, default: 0 },
      issues: [String],
      finishedAt: Date,
    },
    { timestamps: true },
  ),
  'syncLogs',
)
export const Audit = model(
  'Audit',
  new Schema({ actor: String, action: String, target: String }, { timestamps: true }),
  'auditLogs',
)
