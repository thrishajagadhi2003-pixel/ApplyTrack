import { checkMessage } from '../utils/scamRules.js'

// true = should be warned (Medium or High)
const samples = [
  [true, 'Pay Rs 2000 registration fee to confirm your job'],
  [true, 'Refundable security deposit of 5000 is required'],
  [true, 'GPay 999 for training before joining'],
  [true, 'Laptop charges must be paid today'],
  [true, 'Join panna 1500 pay pannunga'],
  [true, 'Share the OTP to verify your profile'],
  [true, 'Send your bank password for salary setup'],
  [true, 'Send your Aadhaar and PAN card to apply'],
  [true, 'You are selected without interview. Pay processing fee now'],
  [true, 'Kindly transfer the amount of Rs 750 for ID card'],
  [true, 'Your seat is reserved. Make a payment of 3000 to continue'],
  [true, 'Registration ku 500 rupees anuppunga sir'],
  [true, 'Earn 50000 per week by just liking videos'],
  [true, 'Scan this QR code to receive your offer letter'],
  [true, 'Buy the training kit worth 4000 from us'],
  [false, 'Your interview is scheduled on Monday at 10 AM'],
  [false, 'We never charge any fee for recruitment'],
  [false, 'No registration fee is required'],
  [false, 'Never share your OTP or password with anyone'],
  [false, 'Please send your updated resume by Friday'],
  [false, 'We will pay a stipend of Rs 10000 per month'],
  [false, 'The salary is 25000 per month'],
  [false, 'Join the Google Meet link for your technical round'],
  [false, 'Bring your original certificates on joining day'],
  [false, 'We could not shortlist your profile this time'],
  [false, 'Please confirm your availability today'],
  [false, 'You will work on our payment gateway and fee module'],
  [false, 'Candidates need not pay any amount to anyone'],
  [false, 'The role involves processing fees for hospital patients'],
  [false, 'Complete the online test within 24 hours'],
]

const count = { TP: 0, FP: 0, TN: 0, FN: 0 }
for (const [expected, text] of samples) {
  const warned = checkMessage(text).level !== 'Low'
  const key = warned ? (expected ? 'TP' : 'FP') : expected ? 'FN' : 'TN'
  count[key]++
  if (key === 'FP' || key === 'FN') console.log(key, '-', text)
}

console.log(count)
console.log('Precision:', (count.TP / (count.TP + count.FP)).toFixed(2))
console.log('Recall:', (count.TP / (count.TP + count.FN)).toFixed(2))