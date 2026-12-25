import mongoose from 'mongoose'

const checklistItemSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 200 },
    done: { type: Boolean, default: false },
  },
  { _id: false }
)

const interviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true },
    round: { type: String, default: 'Technical', trim: true },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid interview date.'],
    },
    time: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'Enter a valid interview time.'],
    },
    mode: { type: String, enum: ['Online', 'Offline'], default: 'Online' },
    meetingLink: { type: String, default: '', trim: true },
    notes: { type: String, default: '' },
    checklist: { type: [checklistItemSchema], default: [] },
  },
  { timestamps: true }
)

interviewSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.userId
    return ret
  },
})

export default mongoose.model('Interview', interviewSchema)