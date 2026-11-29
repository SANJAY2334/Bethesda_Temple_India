import { Router } from 'express'
import {
  createDonationOrder,
  listDonations,
  verifyDonation,
  handleRazorpayWebhook,
  updateDonationStatus,
} from '../controllers/donationController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validate.js'
import { donationLimiter } from '../middleware/rateLimiter.js'
import {
  donationOrderSchema,
  donationVerifySchema,
  donationStatusUpdateSchema,
} from '../validations/schemas.js'

const router = Router()

router.post('/create-order', donationLimiter, validate(donationOrderSchema), createDonationOrder)
router.post('/verify', donationLimiter, validate(donationVerifySchema), verifyDonation)
router.post('/webhook', handleRazorpayWebhook)
router.get('/', protect, authorize('admin', 'finance'), listDonations)
router.put('/:id/status', protect, authorize('admin', 'finance'), validate(donationStatusUpdateSchema), updateDonationStatus)
router.patch('/:id/status', protect, authorize('admin', 'finance'), validate(donationStatusUpdateSchema), updateDonationStatus)

export default router
