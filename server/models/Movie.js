import mongoose from 'mongoose'
const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    year: Number,
    genre: String,
    genres: [String],
    language: String,
    releaseDate: String,
    runtime: String,
    rating: Number,
    poster: String,
    backdrop: String,
    trailerUrl: String,
    description: String,
    cast: [String],
    popularity: Number,
    tmdbId: { type: Number, unique: true, sparse: true },
    source: { type: String, enum: ['manual', 'demo', 'tmdb'], default: 'manual' },
    providers: [{ _id: false, name: String, type: { type: String } }],
    watchUrl: String,
    hidden: { type: Boolean, default: false },
    overrides: [String],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_d, ret) {
        delete ret._id
        delete ret.__v
        delete ret.overrides
        return ret
      },
    },
  },
)
schema.index({ hidden: 1, language: 1, year: -1 })
schema.index({ hidden: 1, genres: 1, rating: -1 })
schema.index({ title: 1 })
export default mongoose.model('Movie', schema)
export const visible = { hidden: { $ne: true } }
