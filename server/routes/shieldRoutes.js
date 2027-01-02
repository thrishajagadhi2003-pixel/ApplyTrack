import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { quickCheck, saveCheck, getChecks, deleteCheck } from '../controllers/shieldController.js'
import { getTimeline } from '../controllers/timelineController.js'
import { createCall, getCalls, deleteCall } from '../controllers/callController.js'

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

export default router