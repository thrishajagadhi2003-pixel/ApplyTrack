import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { quickCheck } from '../controllers/shieldController.js'

const router = Router()

router.use(protect) // every route below needs login

router.post('/check', quickCheck)

export default router
