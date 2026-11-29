import express from 'express'
import {
  uploadMatrimonialFile,
  createMatrimonialProfile,
  getMatrimonialProfiles,
  getMatrimonialProfile,
  updateMatrimonialStatus,
  deleteMatrimonialProfile,
} from '../controllers/matrimonialController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { contactLimiter } from '../middleware/rateLimiter.js'
import { documentUpload } from '../middleware/upload.js'
import { validate } from '../middleware/validate.js'
import {
  matrimonialProfileSchema,
  matrimonialStatusSchema,
} from '../validations/schemas.js'

const router = express.Router()

// Public: Upload photo/document & submit matrimonial profile
router.post('/upload-file', contactLimiter, documentUpload.single('file'), uploadMatrimonialFile)
router.post('/', contactLimiter, validate(matrimonialProfileSchema), createMatrimonialProfile)

// Admin Routes
router.get('/', protect, authorize('admin', 'editor'), getMatrimonialProfiles)
router.get('/:id', protect, authorize('admin', 'editor'), getMatrimonialProfile)
router.put('/:id/status', protect, authorize('admin'), validate(matrimonialStatusSchema), updateMatrimonialStatus)
router.delete('/:id', protect, authorize('admin'), deleteMatrimonialProfile)

export default router
