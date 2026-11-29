import jwt from 'jsonwebtoken'
import asyncHandler from 'express-async-handler'
import { User } from '../models/User.js'
import { isTokenRevoked } from '../services/tokenRevocationService.js'

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null

  if (!token) {
    res.status(401)
    throw new Error('Not authorized - no token provided')
  }

  const revoked = await isTokenRevoked(token)
  if (revoked) {
    res.status(401)
    throw new Error('Token has been revoked. Please login again.')
  }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    res.status(401)
    throw new Error(
      error.name === 'TokenExpiredError'
        ? 'Token has expired. Please login again.'
        : 'Invalid token. Authorization denied.',
    )
  }

  const user = await User.findById(decoded.id).select('-password')
  if (!user || !user.active) {
    res.status(401)
    throw new Error('User not found or account inactive')
  }

  req.user = user
  req.token = token
  next()
})

export const optionalProtect = asyncHandler(async (req, _res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null

  if (token) {
    try {
      const revoked = await isTokenRevoked(token)
      if (!revoked) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.id).select('-password')
        if (user && user.active) {
          req.user = user
          req.token = token
        }
      }
    } catch {
      // Ignore token verification errors for optional protect
    }
  }
  next()
})

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403)
    throw new Error('Insufficient permissions')
  }
  next()
}
