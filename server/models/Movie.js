import mongoose from 'mongoose'

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    genre: { type: String, required: true, trim: true },
    runtime: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 0, max: 10 },
    quality: { type: String, required: true, trim: true },
    poster: { type: String, required: true, trim: true },
    backdrop: { type: String, required: true, trim: true },
    trailerUrl: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id.toString()
        delete ret._id
        delete ret.__v
        return ret
      },
    },
  }
)

const Movie = mongoose.model('Movie', movieSchema)

export default Movie
