import mongoose from 'mongoose'

const reminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    company: { type: String, default: '', trim: true },
    dueDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid due date.'],
    },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
)

reminderSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.userId
    return ret
  },
})

export default mongoose.model('Reminder', reminderSchema)