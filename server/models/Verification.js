import mongoose from 'mongoose'

export const STEPS = ['website', 'careersPage', 'emailDomain', 'officialContact', 'interviewDetails', 'noPayment']
export const DECISIONS = ['Undecided', 'Continue', 'Pause', 'Do not proceed']

const verificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    officialDomain: { type: String, default: '', maxlength: 253 },
    recruiterDomain: { type: String, default: '', maxlength: 253 },
    steps: [{ type: String, enum: STEPS }],
    decision: { type: String, enum: DECISIONS, default: 'Undecided' },
  },
  { timestamps: true }
)

verificationSchema.index({ userId: 1, applicationId: 1 }, { unique: true })

export default mongoose.model('Verification', verificationSchema)