import mongoose from 'mongoose'
import Interview from '../models/Interview.js'
import {
  rules, textError, upcomingDateError, timeError, urlError,
} from '../utils/validators.js'

const roundOptions = ['Written test', 'Technical', 'HR', 'Managerial', 'Final']
const textFields = ['company', 'round', 'date', 'time', 'mode', 'meetingLink', 'notes']

function cleanChecklist(value) {
  if (!Array.isArray(value)) return undefined
  return value
    .slice(0, 20)
    .filter((item) => item && typeof item.text === 'string' && item.text.trim())
    .map((item) => ({ text: item.text.trim().slice(0, 200), done: Boolean(item.done) }))
}

// Take only the fields we allow
function pickFields(body) {
  const data = {}
  for (const field of textFields) {
    if (typeof body[field] === 'string') data[field] = body[field].trim()
  }
  const checklist = cleanChecklist(body.checklist)
  if (checklist) data.checklist = checklist
  return data
}

function validateInterview(data, partial) {
  // On update we only check the fields that were sent
  const has = (field) => !partial || field in data
  const problems = []

  if (has('company')) problems.push(textError(data.company, { label: 'Company name', rule: rules.company, required: true }))
  if (has('round') && !roundOptions.includes(data.round)) problems.push('Choose a valid interview round.')
  if (has('date')) problems.push(upcomingDateError(data.date, 'interview date'))
  if (has('time')) problems.push(timeError(data.time))
  if (has('mode') && !['Online', 'Offline'].includes(data.mode)) problems.push('Choose Online or Offline.')
  if (has('meetingLink')) problems.push(urlError(data.meetingLink, 'meeting link'))
  if (data.notes && data.notes.length > 2000) problems.push('Notes must be 2000 characters or fewer.')

  return problems.find(Boolean) || ''
}

function handleError(res, error) {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)[0].message
    return res.status(400).json({ message })
  }
  console.error('Interview error:', error.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export async function getInterviews(req, res) {
  try {
    const interviews = await Interview.find({ userId: req.userId }).sort({ date: 1, time: 1 })
    res.json(interviews)
  } catch (error) {
    handleError(res, error)
  }
}

export async function createInterview(req, res) {
  try {
    const data = pickFields(req.body)
    const problem = validateInterview(data, false)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const interview = await Interview.create({ ...data, userId: req.userId })
    res.status(201).json(interview)
  } catch (error) {
    handleError(res, error)
  }
}

export async function updateInterview(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Interview not found.' })
    }

    const data = pickFields(req.body)
    const problem = validateInterview(data, true)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const interview = await Interview.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      data,
      { new: true, runValidators: true }
    )

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' })
    }
    res.json(interview)
  } catch (error) {
    handleError(res, error)
  }
}

export async function deleteInterview(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Interview not found.' })
    }

    const interview = await Interview.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    })

    if (!interview) {
      return res.status(404).json({ message: 'Interview not found.' })
    }
    res.json({ message: 'Interview deleted.' })
  } catch (error) {
    handleError(res, error)
  }
}