import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    location: { type: String, default: '', trim: true },
    type: { type: String, enum: ['Full-time', 'Internship', 'Remote'], default: 'Full-time' },
    source: { type: String, default: 'Other', trim: true },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'],
      default: 'Applied',
    },
    appliedDate: { type: String, required: true },
    salary: { type: String, default: '' },
    jobUrl: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
)

// Send "id" to the frontend instead of "_id", and hide internal fields
applicationSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.userId
    return ret
  },
})

export default mongoose.model('Application', applicationSchema)