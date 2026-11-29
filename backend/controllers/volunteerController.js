import VolunteerApplication from '../models/VolunteerApplication.js'
import { uploadBuffer } from '../services/cloudinaryService.js'

//
// Upload Volunteer Photo (Public)
//
export const uploadVolunteerPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400)
      throw new Error('Image file is required.')
    }

    const hasCloudinary =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'dev'

    if (hasCloudinary) {
      const result = await uploadBuffer(req.file, 'bethesda-temple/volunteers')
      return res.status(201).json({
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
      })
    }

    const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
    return res.status(201).json({
      success: true,
      url: dataUrl,
    })
  } catch (error) {
    next(error)
  }
}

//
// Create Volunteer Application (Public)
//
export const createVolunteerApplication = async (req, res, next) => {
  try {
    const application = await VolunteerApplication.create(req.body)

    res.status(201).json({
      success: true,
      message: 'Volunteer application submitted successfully.',
      data: application,
    })
  } catch (error) {
    next(error)
  }
}

//
// Get All Applications (Admin)
//
export const getVolunteerApplications = async (req, res, next) => {
  try {
    const applications = await VolunteerApplication.find().sort({
      createdAt: -1,
    })

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    })
  } catch (error) {
    next(error)
  }
}

//
// Get Single Application (Admin)
//
export const getVolunteerApplication = async (req, res, next) => {
  try {
    const application = await VolunteerApplication.findById(req.params.id)

    if (!application) {
      res.status(404)
      throw new Error('Application not found.')
    }

    res.status(200).json({
      success: true,
      data: application,
    })
  } catch (error) {
    next(error)
  }
}

//
// Update Status (Approve / Reject) (Admin)
//
export const updateVolunteerStatus = async (req, res, next) => {
  try {
    const application = await VolunteerApplication.findById(req.params.id)

    if (!application) {
      res.status(404)
      throw new Error('Application not found.')
    }

    application.status = req.body.status
    application.reviewedBy = req.user?.name || req.user?.email || 'Admin'
    application.reviewedAt = new Date()

    await application.save()

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      data: application,
    })
  } catch (error) {
    next(error)
  }
}

//
// Delete Application (Admin)
//
export const deleteVolunteerApplication = async (req, res, next) => {
  try {
    const application = await VolunteerApplication.findById(req.params.id)

    if (!application) {
      res.status(404)
      throw new Error('Application not found.')
    }

    await application.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}
