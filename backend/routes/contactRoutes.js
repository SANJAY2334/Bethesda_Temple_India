import { Router } from 'express'
import { sendContact } from '../controllers/contactController.js'
import { validate } from '../middleware/validate.js'
import { contactLimiter } from '../middleware/rateLimiter.js'
import { contactSchema } from '../validations/schemas.js'

const router = Router()

router.post('/', contactLimiter, validate(contactSchema), sendContact)

export default router
