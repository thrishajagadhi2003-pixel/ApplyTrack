import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'
import Reminder from '../models/Reminder.js'
import ScamCheck from '../models/ScamCheck.js'

const indiaDay = (date) => date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

// GET /api/shield/timeline/:applicationId
export async function getTimeline(req, res) {
  try {
    const { applicationId } = req.params
    const application =
      mongoose.isValidObjectId(applicationId) &&
      (await Application.findOne({ _id: applicationId, userId: req.userId }))
    if (!application) return res.status(404).json({ message: 'Application not found.' })

    const [checks, interviews, reminders] = await Promise.all([
      ScamCheck.find({ userId: req.userId, applicationId }),
      Interview.find({ userId: req.userId }),
      Reminder.find({ userId: req.userId }),
    ])

    // Interviews and reminders have no applicationId yet, so match by company name
    const company = application.company.toLowerCase()
    const sameCompany = (item) => item.company.toLowerCase() === company

    const events = [
      { date: application.appliedDate, title: `Applied for ${application.role}`, level: '' },
      ...checks.map((c) => ({
        date: indiaDay(c.createdAt),
        title: `Message check: ${c.level} (${c.score}/100)`,
        level: c.level,
      })),
      ...interviews.filter(sameCompany).map((i) => ({
        date: i.date,
        title: `${i.round} interview`,
        level: '',
      })),
      ...reminders.filter(sameCompany).map((r) => ({
        date: r.dueDate,
        title: `Follow-up: ${r.title}`,
        level: '',
      })),
    ].sort((a, b) => a.date.localeCompare(b.date))

    res.json({ company: application.company, status: application.status, events })
  } catch (error) {
    console.error('Timeline error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}