import mongoose from 'mongoose'
import Application from '../models/Application.js'
import ScamCheck from '../models/ScamCheck.js'
import CallLog from '../models/CallLog.js'
import Verification from '../models/Verification.js'
import {
  rules, textError, appliedDateError, salaryError, urlError,
} from '../utils/validators.js'

const allowedFields = [
  'company', 'role', 'location', 'type', 'source', 'status',
  'appliedDate', 'salary', 'jobUrl', 'description', 'notes',
]

// Take only the fields we allow, so nobody can sneak in other data
function pickFields(body) {
  const data = {}
  for (const field of allowedFields) {
    const value = body[field]
    if (typeof value === 'string' || typeof value === 'number') {
      data[field] = String(value).trim()
    }
  }
  return data
}

function validateApplication(data, partial) {
  // On update we only check the fields that were sent
  const has = (field) => !partial || field in data
  const problems = []

  if (has('company')) problems.push(textError(data.company, { label: 'Company name', rule: rules.company, required: true }))
  if (has('role')) problems.push(textError(data.role, { label: 'Job role', rule: rules.role, required: true }))
  if (has('location')) problems.push(textError(data.location, { label: 'Location', rule: rules.location }))
  if (has('appliedDate')) problems.push(appliedDateError(data.appliedDate))
  if (has('salary')) problems.push(salaryError(data.salary))
  if (has('jobUrl')) problems.push(urlError(data.jobUrl, 'job posting link'))
  if (data.description && data.description.length > 5000) problems.push('Job description must be 5000 characters or fewer.')
  if (data.notes && data.notes.length > 2000) problems.push('Notes must be 2000 characters or fewer.')

  return problems.find(Boolean) || ''
}

function handleError(res, error) {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)[0].message
    return res.status(400).json({ message })
  }
  console.error('Application error:', error.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export async function getApplications(req, res) {
  try {
    const applications = await Application.find({ userId: req.userId }).sort({ appliedDate: -1 })
    res.json(applications)
  } catch (error) {
    handleError(res, error)
  }
}

export async function createApplication(req, res) {
  try {
    const data = pickFields(req.body)
    const problem = validateApplication(data, false)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const application = await Application.create({ ...data, userId: req.userId })
    res.status(201).json(application)
  } catch (error) {
    handleError(res, error)
  }
}

export async function updateApplication(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Application not found.' })
    }

    const data = pickFields(req.body)
    const problem = validateApplication(data, true)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      data,
      { new: true, runValidators: true }
    )

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' })
    }
    res.json(application)
  } catch (error) {
    handleError(res, error)
  }
}

export async function deleteApplication(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Application not found.' })
    }

    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    })

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' })
    }
    await ScamCheck.updateMany({ userId: req.userId, applicationId: req.params.id }, { applicationId: null })
    await CallLog.updateMany({ userId: req.userId, applicationId: req.params.id }, { applicationId: null })
    await Verification.deleteMany({ userId: req.userId, applicationId: req.params.id })
    await Verification.deleteMany({ userId: req.userId, applicationId: req.params.id })
    res.json({ message: 'Application deleted.' })
  } catch (error) {
    handleError(res, error)
  }
}