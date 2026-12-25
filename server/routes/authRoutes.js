import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import protect from '../middleware/authMiddleware.js'
import {
  register,
  login,
  resetWithRecoveryCode,
  createRecoveryCode,
  getProfile,
  updateProfile,
  changePassword,
} from '../controllers/authController.js'

const router = Router()

// Only 10 wrong recovery-code attempts per 15 minutes from one computer
const recoveryResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
})

router.post('/register', register)
router.post('/login', login)
router.post('/reset-with-code', recoveryResetLimiter, resetWithRecoveryCode)

// These need login
router.get('/me', protect, getProfile)
router.put('/profile', protect, updateProfile)
router.put('/password', protect, changePassword)
router.post('/recovery-code', protect, createRecoveryCode)

export default router