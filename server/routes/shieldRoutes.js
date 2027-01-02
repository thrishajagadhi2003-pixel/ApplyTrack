import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { quickCheck, saveCheck, getChecks, deleteCheck } from '../controllers/shieldController.js'
import { getTimeline } from '../controllers/timelineController.js'
import { createCall, getCalls, deleteCall } from '../controllers/callController.js'
import { getVerification, saveVerification } from '../controllers/verificationController.js'
import { getSummary } from '../controllers/summaryController.js'

const router = Router()

router.use(protect) // every route below needs login

router.post('/check', quickCheck)
router.post('/checks', saveCheck)
router.get('/checks', getChecks)
router.delete('/checks/:id', deleteCheck)
router.get('/timeline/:applicationId', getTimeline)
router.post('/calls', createCall)
router.get('/calls', getCalls)
router.delete('/calls/:id', deleteCall)
router.get('/recruiter-checks/:applicationId', getVerification)
router.post('/recruiter-checks', saveVerification)
router.get('/summary', getSummary)

export default router