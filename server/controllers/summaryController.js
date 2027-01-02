import CallLog from '../models/CallLog.js'
import ScamCheck from '../models/ScamCheck.js'
import Verification from '../models/Verification.js'

// GET /api/shield/summary : highest warning level and decision for each application
export async function getSummary(req, res) {
  try {
    const linked = { userId: req.userId, applicationId: { $ne: null } }
    const [checks, calls, passports] = await Promise.all([
      ScamCheck.find(linked).select('applicationId level'),
      CallLog.find(linked).select('applicationId level'),
      Verification.find({ userId: req.userId }).select('applicationId decision'),
    ])

    const summary = {}
    const entry = (id) => (summary[id] ||= { level: '', decision: '' })
    // Keep the highest level, so a later Low check does not hide an earlier High one
    const rank = { '': 0, Low: 1, Medium: 2, High: 3 }
    for (const item of [...checks, ...calls]) {
      const current = entry(item.applicationId)
      if (rank[item.level] > rank[current.level]) current.level = item.level
    }
    for (const p of passports) entry(p.applicationId).decision = p.decision
    res.json(summary)
  } catch (error) {
    console.error('Summary error:', error.message)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  }
}