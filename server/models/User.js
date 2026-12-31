import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, unique: true, trim: true, required: true },
    password: { type: String, select: false },
    googleId: { type: String, unique: true, sparse: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    verified: { type: Boolean, default: false },
    suspended: { type: Boolean, default: false },
    authVersion: { type: Number, default: 0 },
    lastLogin: Date,
    watchlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Movie' }],
    verifyHash: { type: String, select: false },
    verifyUntil: Date,
    resetHash: { type: String, select: false },
    resetUntil: Date,
  },
  { timestamps: true },
)
schema.pre('save', async function () {
  if (this.isModified('password') && this.password) this.password = await bcrypt.hash(this.password, 12)
})
schema.methods.matchPassword = function (password) {
  return this.password && bcrypt.compare(password, this.password)
}
export default mongoose.model('User', schema)
export function profile(user) {
  const { id, name, email, role, verified, suspended, createdAt, lastLogin } = user
  return { id, name, email, role, verified, suspended, createdAt, lastLogin }
}
