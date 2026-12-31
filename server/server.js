import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import interviewRoutes from './routes/interviewRoutes.js'
import reminderRoutes from './routes/reminderRoutes.js'
import shieldRoutes from './routes/shieldRoutes.js'

dotenv.config()

// Stop early if a required secret is missing or too weak
if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is missing in server/.env')
  process.exit(1)
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET is missing or too short. Use at least 32 random characters.')
  process.exit(1)
}

const app = express()

// Hosting platforms like Render put a proxy in front of the server
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1)

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '100kb' }))

const tooManyRequests = { message: 'Too many requests. Please try again later.' }

// General limit for every API route
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests,
})

// Stricter limit for login and register (only failed attempts are counted)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests,
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ApplyTrack API is running' })
})

app.use('/api', apiLimiter)
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/interviews', interviewRoutes)
app.use('/api/reminders', reminderRoutes)
app.use('/api/shield', shieldRoutes)

// Unknown API route
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

// Any other error (for example a broken JSON body)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid request body.' })
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request is too large.' })
  }
  console.error('Server error:', err.message)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
})

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
})