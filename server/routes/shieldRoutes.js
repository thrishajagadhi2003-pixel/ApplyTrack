import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { quickCheck, saveCheck, getChecks, deleteCheck } from '../controllers/shieldController.js'

const router = Router()

router.use(protect) // every route below needs login

router.post('/check', quickCheck)
router.post('/checks', saveCheck)
router.get('/checks', getChecks)
router.delete('/checks/:id', deleteCheck)

export default router