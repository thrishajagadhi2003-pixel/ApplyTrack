import mongoose from 'mongoose'

const callLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, default: '' },
    callDate: { type: String, required: true },
    notes: { type: String, default: '' },
    score: Number,
    level: String,
  },
  { timestamps: true }
)

callLogSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.userId
    return ret
  },
})

export default mongoose.model('CallLog', callLogSchema)