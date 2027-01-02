import mongoose from 'mongoose'
import Verification, { STEPS, DECISIONS } from '../models/Verification.js'
import Application from '../models/Application.js'
import { toDomain, compareDomains } from '../utils/domains.js'

const ownsApplication = async (id, userId) =>
  mongoose.isValidObjectId(id) && Boolean(await Application.exists({ _id: id, userId }))

const view = (v) => ({
  officialDomain: v?.officialDomain || '',
  recruiterDomain: v?.recruiterDomain || '',
  steps: v?.steps || [],
  decision: v?.decision || 'Undecided',
  result: compareDomains(v?.officialDomain, v?.recruiterDomain),
})

function fail(res, error) {
  console.error('Verification error:', error.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export async function getVerification(req, res) {
  try {
    const { applicationId } = req.params
    if (!(await ownsApplication(applicationId, req.userId))) {
      return res.status(404).json({ message: 'Application not found.' })
    }
    res.json(view(await Verification.findOne({ userId: req.userId, applicationId })))
  } catch (error) {
    fail(res, error)
  }
}

export async function saveVerification(req, res) {
  try {
    const { applicationId, officialDomain = '', recruiterDomain = '', steps = [], decision = 'Undecided' } = req.body || {}
    const valid =
      typeof officialDomain === 'string' && officialDomain.length <= 300 &&
      typeof recruiterDomain === 'string' && recruiterDomain.length <= 300 &&
      Array.isArray(steps) && steps.every((s) => STEPS.includes(s)) &&
      DECISIONS.includes(decision)
    if (!valid) return res.status(400).json({ message: 'Check the values and try again.' })
    if (!(await ownsApplication(applicationId, req.userId))) {
      return res.status(404).json({ message: 'Application not found.' })
    }
    const saved = await Verification.findOneAndUpdate(
      { userId: req.userId, applicationId },
      {
        officialDomain: toDomain(officialDomain),
        recruiterDomain: toDomain(recruiterDomain),
        steps: [...new Set(steps)],
        decision,
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    )
    res.json(view(saved))
  } catch (error) {
    fail(res, error)
  }
}