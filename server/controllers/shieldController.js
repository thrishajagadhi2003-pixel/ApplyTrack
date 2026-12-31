import mongoose from 'mongoose'
import ScamCheck from '../models/ScamCheck.js'
import Application from '../models/Application.js'
import { checkMessage } from '../utils/scamRules.js'
import { maskSensitive } from '../utils/maskSensitive.js'

function inputError(text, senderEmail) {
  if (typeof text !== 'string' || !text.trim()) return 'Paste a message to check.'
  if (text.length > 5000) return 'Message must be 5000 characters or fewer.'
  if (typeof senderEmail !== 'string' || senderEmail.length > 254) return 'Enter a valid sender email.'
  return ''
}

function analyse(text, senderEmail) {
  const result = checkMessage(text, senderEmail)
  result.findings = result.findings.map((f) => ({ ...f, matchedText: maskSensitive(f.matchedText) }))
  return result
}

function serverError(res, error) {
  console.error('Shield error:', error.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

// POST /api/shield/check : check without saving
export function quickCheck(req, res) {
  const { text, senderEmail = '' } = req.body || {}
  const problem = inputError(text, senderEmail)
  if (problem) return res.status(400).json({ message: problem })
  res.json(analyse(text, senderEmail))
}

// POST /api/shield/checks : check and save
export async function saveCheck(req, res) {
  try {
    const { text, senderEmail = '', applicationId } = req.body || {}
    const problem = inputError(text, senderEmail)
    if (problem) return res.status(400).json({ message: problem })

    // The application must belong to this user
    if (applicationId) {
      const owned =
        mongoose.isValidObjectId(applicationId) &&
        (await Application.exists({ _id: applicationId, userId: req.userId }))
      if (!owned) return res.status(404).json({ message: 'Application not found.' })
    }

    // Score again on the server, never trust a score sent by the browser
    const { score, level, findings, ruleVersion } = analyse(text, senderEmail)
    const check = await ScamCheck.create({
      userId: req.userId,
      applicationId: applicationId || null,
      maskedText: maskSensitive(text.trim()),
      senderDomain: senderEmail.split('@')[1] || '',
      score,
      level,
      findings,
      ruleVersion,
    })
    res.status(201).json(check)
  } catch (error) {
    serverError(res, error)
  }
}

// GET /api/shield/checks
export async function getChecks(req, res) {
  try {
    const checks = await ScamCheck.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(50)
    res.json(checks)
  } catch (error) {
    serverError(res, error)
  }
}

// DELETE /api/shield/checks/:id
export async function deleteCheck(req, res) {
  try {
    const check =
      mongoose.isValidObjectId(req.params.id) &&
      (await ScamCheck.findOneAndDelete({ _id: req.params.id, userId: req.userId }))
    if (!check) return res.status(404).json({ message: 'Check not found.' })
    res.json({ message: 'Check deleted.' })
  } catch (error) {
    serverError(res, error)
  }
}