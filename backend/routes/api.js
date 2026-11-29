import { Router } from 'express'

import authRoutes from './authRoutes.js'
import sermonRoutes from './sermonRoutes.js'
import eventRoutes from './eventRoutes.js'
import galleryRoutes from './galleryRoutes.js'
import testimonialRoutes from './testimonialRoutes.js'
import prayerRoutes from './prayerRequestRoutes.js'
import donationRoutes from './donationRoutes.js'
import homepageRoutes from './homepageRoutes.js'
import contactRoutes from './contactRoutes.js'
import uploadRoutes from './uploadRoutes.js'
import liveStreamRoutes from './liveStreamRoutes.js'
import volunteerRoutes from './volunteerRoutes.js'
import matrimonialRoutes from './matrimonialRoutes.js'

import { generateCsrfToken } from '../middleware/csrfMiddleware.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { Sermon } from '../models/Sermon.js'
import { Event } from '../models/Event.js'
import { GalleryItem } from '../models/GalleryItem.js'
import { PrayerRequest } from '../models/PrayerRequest.js'
import { Testimonial } from '../models/Testimonial.js'
import { Donation } from '../models/Donation.js'
import VolunteerApplication from '../models/VolunteerApplication.js'
import MatrimonialProfile from '../models/MatrimonialProfile.js'

export const apiRouter = Router()

// CSRF Token
apiRouter.get('/csrf-token', generateCsrfToken)

// Admin Stats Endpoint (Fast Aggregation)
apiRouter.get(
  '/stats',
  protect,
  authorize('admin', 'editor', 'finance'),
  async (_req, res, next) => {
    try {
      const [
        sermons,
        events,
        gallery,
        prayers,
        testimonials,
        donations,
        volunteers,
        matrimonial,
      ] = await Promise.all([
        Sermon.countDocuments().catch(() => 0),
        Event.countDocuments().catch(() => 0),
        GalleryItem.countDocuments().catch(() => 0),
        PrayerRequest.countDocuments().catch(() => 0),
        Testimonial.countDocuments().catch(() => 0),
        Donation.countDocuments().catch(() => 0),
        VolunteerApplication.countDocuments().catch(() => 0),
        MatrimonialProfile.countDocuments().catch(() => 0),
      ])

      res.json({
        sermons,
        events,
        gallery,
        prayers,
        testimonials,
        donations,
        volunteers,
        matrimonial,
      })
    } catch (error) {
      next(error)
    }
  },
)

// Authentication
apiRouter.use('/auth', authRoutes)

// Public Routes
apiRouter.use('/homepage', homepageRoutes)
apiRouter.use('/contact', contactRoutes)
apiRouter.use('/uploads', uploadRoutes)

// Church Content
apiRouter.use('/sermons', sermonRoutes)
apiRouter.use('/events', eventRoutes)
apiRouter.use('/gallery', galleryRoutes)
apiRouter.use('/testimonials', testimonialRoutes)
apiRouter.use('/prayer-requests', prayerRoutes)
apiRouter.use('/donations', donationRoutes)
apiRouter.use('/livestream', liveStreamRoutes)

// Volunteer Ministry
apiRouter.use('/volunteers', volunteerRoutes)

// Matrimonial
apiRouter.use('/matrimonial', matrimonialRoutes)
