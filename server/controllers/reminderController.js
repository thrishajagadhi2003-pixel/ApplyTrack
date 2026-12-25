import mongoose from 'mongoose'
import Reminder from '../models/Reminder.js'
import { rules, textError, upcomingDateError } from '../utils/validators.js'

const textFields = ['title', 'company', 'dueDate']

// Take only the fields we allow
function pickFields(body) {
  const data = {}
  for (const field of textFields) {
    if (typeof body[field] === 'string') data[field] = body[field].trim()
  }
  if (typeof body.isCompleted === 'boolean') data.isCompleted = body.isCompleted
  return data
}

function validateReminder(data, partial) {
  // On update we only check the fields that were sent
  // (so ticking a reminder as done does not re-check an old due date)
  const has = (field) => !partial || field in data
  const problems = []

  if (has('title')) problems.push(textError(data.title, { label: 'Reminder title', rule: rules.title, required: true, min: 3, max: 100 }))
  if (has('company')) problems.push(textError(data.company, { label: 'Company name', rule: rules.company }))
  if (has('dueDate')) problems.push(upcomingDateError(data.dueDate, 'due date'))

  return problems.find(Boolean) || ''
}

function handleError(res, error) {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)[0].message
    return res.status(400).json({ message })
  }
  console.error('Reminder error:', error.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export async function getReminders(req, res) {
  try {
    const reminders = await Reminder.find({ userId: req.userId }).sort({ dueDate: 1 })
    res.json(reminders)
  } catch (error) {
    handleError(res, error)
  }
}

export async function createReminder(req, res) {
  try {
    const data = pickFields(req.body)
    const problem = validateReminder(data, false)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const reminder = await Reminder.create({ ...data, userId: req.userId })
    res.status(201).json(reminder)
  } catch (error) {
    handleError(res, error)
  }
}

export async function updateReminder(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Reminder not found.' })
    }

    const data = pickFields(req.body)
    const problem = validateReminder(data, true)
    if (problem) {
      return res.status(400).json({ message: problem })
    }

    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      data,
      { new: true, runValidators: true }
    )

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' })
    }
    res.json(reminder)
  } catch (error) {
    handleError(res, error)
  }
}

export async function deleteReminder(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Reminder not found.' })
    }

    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    })

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found.' })
    }
    res.json({ message: 'Reminder deleted.' })
  } catch (error) {
    handleError(res, error)
  }
}