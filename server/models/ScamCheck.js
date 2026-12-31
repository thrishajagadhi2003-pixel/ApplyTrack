import mongoose from 'mongoose'

const scamCheckSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
    maskedText: { type: String, required: true },
    senderDomain: { type: String, default: '' },
    score: { type: Number, required: true },
    level: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    findings: { type: Array, default: [] },
    ruleVersion: { type: String, required: true },
  },
  { timestamps: true }
)

scamCheckSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
    delete ret.__v
    delete ret.userId
    return ret
  },
})

export default mongoose.model('ScamCheck', scamCheckSchema)