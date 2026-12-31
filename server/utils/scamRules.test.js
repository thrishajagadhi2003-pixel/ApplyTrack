import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkMessage } from './scamRules.js'

const ids = (text, email) => checkMessage(text, email).findings.map((f) => f.ruleId)

const flagged = [
  ['Pay Rs. 1500 registration fee today', 'FEE_DEMAND'],
  ['No need to worry, pay the amount of Rs 500', 'FEE_DEMAND'],
  ['If you do not pay the training fee, your offer is cancelled', 'FEE_DEMAND'],
  ['We do not charge fees, but send Rs 900 deposit for laptop', 'FEE_DEMAND'],
  ['Fees kattunga sir', 'FEE_DEMAND'],
  ['Please share the OTP you received', 'SECRET_REQUEST'],
  ['Send your Aadhaar and photo', 'EARLY_ID'],
]

const clean = [
  'We never charge any fee',
  'No registration fee is required',
  'We never ask candidates to pay, transfer or deposit any amount',
  'Never share your OTP with anyone',
  'Your interview is on Monday at 10 AM',
  'We pay a stipend of Rs 10000',
]

for (const [text, rule] of flagged) {
  test(`flags: ${text}`, () => assert.ok(ids(text).includes(rule)))
}

for (const text of clean) {
  test(`clean: ${text}`, () => assert.deepEqual(ids(text), []))
}

test('fee demand is High', () => {
  assert.equal(checkMessage('Pay the registration fee').level, 'High')
})

test('small company with Gmail on WhatsApp is not High', () => {
  const result = checkMessage('Contact us only on WhatsApp', 'hr@gmail.com')
  assert.equal(result.level, 'Medium')
})
