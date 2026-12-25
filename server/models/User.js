import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    preferredLocation: { type: String, default: '', trim: true },
    preferredRoles: { type: String, default: '', trim: true },
    // We store only a hash of the recovery code, never the code itself
    recoveryCodeHash: { type: String, select: false },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)