import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import {
  getInterviews,
  createInterview,
  updateInterview,
  deleteInterview,
} from '../controllers/interviewController.js'

const router = Router()

router.use(protect) // every route below needs login

router.get('/', getInterviews)
router.post('/', createInterview)
router.put('/:id', updateInterview)
router.delete('/:id', deleteInterview)

export default router