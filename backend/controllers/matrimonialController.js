import { Readable } from 'stream'
import { cloudinary } from '../config/cloudinary.js'
import MatrimonialProfile from '../models/MatrimonialProfile.js'

function uploadDocumentBuffer(file, folder = 'bethesda-temple/matrimonial') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) reject(error)
        else resolve(result)
      },
    )
    Readable.from(file.buffer).pipe(stream)
  })
}

export const uploadMatrimonialFile = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400)
      throw new Error('File is required.')
    }

    const hasCloudinary =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'dev'

    if (hasCloudinary) {
      const result = await uploadDocumentBuffer(req.file, 'bethesda-temple/matrimonial')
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

export const createMatrimonialProfile = async (req, res, next) => {
  try {
    const profile = await MatrimonialProfile.create(req.body)
    res.status(201).json({
      success: true,
      message: 'Matrimonial registration submitted successfully.',
      data: profile,
    })
  } catch (error) {
    next(error)
  }
}

export const getMatrimonialProfiles = async (_req, res, next) => {
  try {
    const profiles = await MatrimonialProfile.find().sort({ createdAt: -1 })
    res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles,
    })
  } catch (error) {
    next(error)
  }
}

export const getMatrimonialProfile = async (req, res, next) => {
  try {
    const profile = await MatrimonialProfile.findById(req.params.id)
    if (!profile) {
      res.status(404)
      throw new Error('Profile not found.')
    }
    res.status(200).json({
      success: true,
      data: profile,
    })
  } catch (error) {
    next(error)
  }
}

export const updateMatrimonialStatus = async (req, res, next) => {
  try {
    const profile = await MatrimonialProfile.findById(req.params.id)
    if (!profile) {
      res.status(404)
      throw new Error('Profile not found.')
    }

    profile.status = req.body.status
    profile.reviewedBy = req.user?.name || req.user?.email || 'Admin'
    profile.reviewedAt = new Date()

    await profile.save()

    res.status(200).json({
      success: true,
      message: 'Profile status updated successfully.',
      data: profile,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteMatrimonialProfile = async (req, res, next) => {
  try {
    const profile = await MatrimonialProfile.findById(req.params.id)
    if (!profile) {
      res.status(404)
      throw new Error('Profile not found.')
    }

    await profile.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Profile deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}
