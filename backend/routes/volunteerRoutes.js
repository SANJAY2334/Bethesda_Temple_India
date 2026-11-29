import express from 'express'
import {
  createVolunteerApplication,
  getVolunteerApplications,
  getVolunteerApplication,
  updateVolunteerStatus,
  deleteVolunteerApplication,
  uploadVolunteerPhoto,
} from '../controllers/volunteerController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { contactLimiter } from '../middleware/rateLimiter.js'
import { upload } from '../middleware/upload.js'
import { validate } from '../middleware/validate.js'
import {
  volunteerApplicationSchema,
  volunteerStatusSchema,
} from '../validations/schemas.js'

const router = express.Router()

// Public: Upload volunteer photo & submit volunteer application
router.post('/upload-photo', contactLimiter, upload.single('image'), uploadVolunteerPhoto)
router.post('/', contactLimiter, validate(volunteerApplicationSchema), createVolunteerApplication)

// Admin Routes
router.get('/', protect, authorize('admin', 'editor'), getVolunteerApplications)
router.get('/:id', protect, authorize('admin', 'editor'), getVolunteerApplication)
router.put('/:id/status', protect, authorize('admin'), validate(volunteerStatusSchema), updateVolunteerStatus)
router.delete('/:id', protect, authorize('admin'), deleteVolunteerApplication)

export default router
