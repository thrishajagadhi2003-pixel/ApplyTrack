import { checkMessage } from '../utils/scamRules.js'
import { maskSensitive } from '../utils/maskSensitive.js'

// POST /api/shield/check : check a message without saving it
export function quickCheck(req, res) {
  const { text, senderEmail = '' } = req.body || {}

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ message: 'Paste a message to check.' })
  }
  if (text.length > 5000) {
    return res.status(400).json({ message: 'Message must be 5000 characters or fewer.' })
  }
  if (typeof senderEmail !== 'string' || senderEmail.length > 254) {
    return res.status(400).json({ message: 'Enter a valid sender email.' })
  }

  const result = checkMessage(text, senderEmail)
  result.findings = result.findings.map((f) => ({ ...f, matchedText: maskSensitive(f.matchedText) }))
  res.json(result)
}
