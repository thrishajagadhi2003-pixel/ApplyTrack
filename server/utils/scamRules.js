// Rule engine: reads a recruitment message and lists warning signs.
// It only gives warnings. It cannot prove that a job is genuine or fake.

export const RULE_VERSION = '1.0'

const rules = [
    {
    id: 'HIGH_PAY',
    label: 'Unrealistic pay for little work',
    points: 15,
    patterns: [/\bearn\b.{0,30}\d[\d,]{3,}.{0,20}\b(per|a|every)\s*(day|week)\b/i,
      /\b(liking|watching)\s+(youtube\s+)?(videos|posts|reels)\b/i],
    advice: 'Easy work with very high pay is a warning sign. Verify before joining.',
  },
  {
    id: 'LOOKALIKE_LINK',
    label: 'Link that may imitate a company',
    points: 15,
    patterns: [/https?:\/\/[^\s\/]*-(careers?|jobs?|hr|hiring|recruitment|offers?)\b/i],
    advice: 'Do not click. Search for the official company website yourself.',
  },
  {
    id: 'FEE_DEMAND',
    label: 'Asks for money',
    points: 50,
    patterns: [
      /\b(registration|training|processing|security|verification|joining|laptop)\s+(fees?|deposit|charges?|amount)\b/i,
      /\b(pay|send|deposit|transfer|gpay|phonepe)\b.{0,40}(\bfees?\b|\bdeposit\b|\bamount\b|\brs\b|\binr\b|₹)/i,
      /\b(fees?|amount)\b.{0,20}\b(kattunga|kattanum|pay pannunga|anuppunga)\b/i,
      /(?<!\b(we|company)\s+(will\s+)?)\b(pay|transfer|deposit|gpay|phonepe|paytm)\s+(me\s+|us\s+)?((rs|inr)\s*|₹\s*)?\d[\d,]{2,}/i,
      /\b\d[\d,]{2,}\s*(rs\s*)?(pay pannunga|kattunga|kattanum|anuppunga)\b/i,
    ],
    advice: 'Do not pay. Check with the company using contact details from its official website.',
  },
  {
    id: 'SECRET_REQUEST',
    label: 'Asks for OTP, PIN or password',
    points: 50,
    patterns: [/\b(share|send|tell|give|enter|sollunga|anuppunga)\b.{0,30}\b(otp|pin|password|cvv)\b/i,
      /\b(otp|pin|cvv)\b.{0,20}\b(sollunga|anuppunga|share pannunga)\b/i],
    advice: 'Never share these with anyone.',
  },
  {
    id: 'EARLY_ID',
    label: 'Asks for Aadhaar or PAN',
    points: 30,
    patterns: [/\b(share|send|upload|submit|anuppunga)\b.{0,30}\b(aadhaa?r|pan (card|number|no))\b/i],
    advice: 'Ask why it is needed now. Verify the employer first.',
  },
  {
    id: 'NO_INTERVIEW',
    label: 'Offer without interview',
    points: 20,
    patterns: [/\b(selected|hired|offer)\b.{0,40}\bwithout\s+(any\s+)?(interview|test)\b/i,
      /\bdirect (joining|selection|offer)\b/i],
    advice: 'Ask what the selection process was.',
  },
  {
    id: 'SHORT_LINK',
    label: 'Shortened link',
    points: 15,
    patterns: [/\b(bit\.ly|tinyurl\.com|cutt\.ly|t\.co|rb\.gy)\//i],
    advice: 'Do not click. Open the company website yourself.',
  },
  {
    id: 'PRESSURE',
    label: 'Pressure to act quickly',
    points: 10,
    patterns: [/\b(pay|confirm|join|reply)\b.{0,40}\b(today|immediately|now|within \d+ (hours?|minutes?))\b/i,
      /\b(last chance|limited slots|innaike)\b/i],
    advice: 'Take time to verify before doing anything.',
  },
  {
    id: 'CHAT_ONLY',
    label: 'Contact only on WhatsApp or Telegram',
    points: 10,
    patterns: [/\b(only (on|through|via)\s+(whatsapp|telegram)|(whatsapp|telegram) only)\b/i],
    advice: 'Ask for an official company email.',
  },
]

// "We never charge any fee" or "Do not share your OTP" are not demands
const negations = [
  /\b(we|company)\s+(will\s+)?pay\b.{0,20}\b(stipend|salary)\b/i,
  /\b(never|not|don'?t|won'?t)\s+(\w+\s+){0,2}(ask|charge|collect|require|demand|take|share|send|need to pay|have to pay)\b/i,
  /\bno\s+(\w+\s+)?(fees?|deposit|charges?|payment)\b/i,
  /\b(katta|pay panna|share panna)\s*(vendam|venam|thevai ?illa)\b/i,
]

const freeMail = /@(gmail|yahoo|outlook|hotmail|rediffmail)\.com$/i

function splitSentences(text) {
  // Keep "Rs. 500" together, then split into sentences
  return text
    .replace(/\brs\.\s*/gi, 'Rs ')
    .split(/[!?\n;]+|\.(?=\s|$)|\bbut\b/i)
    .map((part) => part.trim())
    .filter(Boolean)
}

export function checkMessage(text = '', senderEmail = '') {
  const sentences = splitSentences(String(text))
  const findings = []

  for (const rule of rules) {
    const matched = sentences.find(
      (s) => !negations.some((n) => n.test(s)) && rule.patterns.some((p) => p.test(s))
    )
    if (matched) {
      const { id, label, points, advice } = rule
      findings.push({ ruleId: id, label, points, advice, matchedText: matched })
    }
  }

  if (freeMail.test(senderEmail.trim())) {
    findings.push({
      ruleId: 'FREE_EMAIL', label: 'Free email used as HR', points: 15,
      advice: 'A weak sign by itself. Compare with the official company domain.',
      matchedText: senderEmail.trim(),
    })
  }

  const score = Math.min(100, findings.reduce((sum, f) => sum + f.points, 0))
  const level = score >= 50 ? 'High' : score >= 25 ? 'Medium' : 'Low'
  const summary = findings.length ? 'Warning signs found' : 'No strong warning signs found'

  return { score, level, summary, findings, ruleVersion: RULE_VERSION }
}