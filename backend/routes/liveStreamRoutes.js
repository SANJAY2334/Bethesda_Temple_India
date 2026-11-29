import { Router } from 'express'
import {
  getCurrentStream,
  createOrUpdateStream,
} from '../controllers/liveStreamController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'
import { livestreamSchema } from '../validations/schemas.js'

const router = Router()

router.get('/', getCurrentStream)
router.post(
  '/',
  protect,
  authorize('admin', 'editor'),
  validate(livestreamSchema),
  createOrUpdateStream,
)

export default router
