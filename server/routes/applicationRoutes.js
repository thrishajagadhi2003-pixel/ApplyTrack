import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js'

const router = Router()

router.use(protect) // every route below needs login

router.get('/', getApplications)
router.post('/', createApplication)
router.put('/:id', updateApplication)
router.delete('/:id', deleteApplication)

export default router