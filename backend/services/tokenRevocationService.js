import { createClient } from 'redis'
import mongoose from 'mongoose'
import { logger } from '../utils/logger.js'
import { RevokedToken } from '../models/RevokedToken.js'

let redisClient = null
const localRevocationStore = new Set()

async function getRedisClient() {
  if (redisClient && redisClient.isOpen) {
    return redisClient
  }

  if (!process.env.REDIS_URL) {
    return null
  }

  try {
    redisClient = createClient({
      url: process.env.REDIS_URL,
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 50, 500),
      },
    })

    redisClient.on('error', (err) => logger.error({ err }, 'Redis client error'))
    redisClient.on('connect', () => logger.info('Redis connected'))

    await redisClient.connect()
    return redisClient
  } catch (error) {
    logger.warn('Failed to connect to Redis, fallback store will be used: ' + error.message)
    return null
  }
}

export async function revokeToken(token) {
  if (!token) return false

  let redisSuccess = false
  const client = await getRedisClient()

  if (client) {
    try {
      const key = `revoked_token:${token}`
      await client.setEx(key, 604800, '1')
      redisSuccess = true
    } catch (error) {
      logger.error({ error }, 'Failed to revoke token in Redis')
    }
  }

  // Persistent database fallback (survives server restarts and multi-instance deployments)
  try {
    if (mongoose.connection?.readyState === 1) {
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      await RevokedToken.findOneAndUpdate(
        { token },
        { token, expiresAt },
        { upsert: true, new: true },
      )
      return true
    }
  } catch (dbError) {
    logger.error({ dbError }, 'Failed to persist revoked token to MongoDB')
  }

  // Memory fallback for offline / test environments
  localRevocationStore.add(token)
  return redisSuccess || true
}

export async function isTokenRevoked(token) {
  if (!token) return false
  if (localRevocationStore.has(token)) return true

  const client = await getRedisClient()
  if (client) {
    try {
      const key = `revoked_token:${token}`
      const revoked = await client.exists(key)
      if (revoked === 1) return true
    } catch (error) {
      logger.error({ error }, 'Failed to check token revocation in Redis')
    }
  }

  // Check persistent MongoDB fallback
  try {
    if (mongoose.connection?.readyState === 1) {
      const exists = await RevokedToken.exists({ token })
      if (exists) return true
    }
  } catch (dbError) {
    logger.error({ dbError }, 'Failed to check token revocation in MongoDB')
  }

  return localRevocationStore.has(token)
}

export async function closeRedisConnection() {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit()
    logger.info('Redis connection closed')
  }
}
