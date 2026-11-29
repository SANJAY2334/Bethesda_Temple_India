import { logger } from '../utils/logger.js'

export function validateEnv() {
  const required = [
    'MONGODB_URI',
    'JWT_SECRET',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ]

  const missing = required.filter(
    (key) =>
      !process.env[key] ||
      process.env[key].trim() === '',
  )

  if (missing.length) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        `Missing production environment variables: ${missing.join(', ')}`,
      )
    } else {
      logger.warn(
        `Missing environment variables in development: ${missing.join(', ')}. Offline/mock fallback mode will be used where applicable.`,
      )
      if (!process.env.JWT_SECRET) {
        process.env.JWT_SECRET = 'dev-jwt-secret-key-at-least-32-characters-long-bethesda-temple'
      }
    }
  }

  // Production safety checks
  if (process.env.NODE_ENV === 'production') {
    const invalid = []

    if (process.env.CLOUDINARY_CLOUD_NAME === 'dev') {
      invalid.push('CLOUDINARY_CLOUD_NAME')
    }

    if (process.env.CLOUDINARY_API_KEY === 'dev') {
      invalid.push('CLOUDINARY_API_KEY')
    }

    if (process.env.CLOUDINARY_API_SECRET === 'dev') {
      invalid.push('CLOUDINARY_API_SECRET')
    }

    if (
      process.env.JWT_SECRET === 'dev' ||
      (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32)
    ) {
      invalid.push('JWT_SECRET')
    }

    if (invalid.length) {
      throw new Error(
        `Invalid production environment variables: ${invalid.join(', ')}`,
      )
    }
  }
}
