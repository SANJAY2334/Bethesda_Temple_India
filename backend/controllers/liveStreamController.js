import asyncHandler from 'express-async-handler'
import { LiveStream } from '../models/LiveStream.js'

export const getCurrentStream = asyncHandler(async (_req, res) => {
  const stream = await LiveStream.findOne()
    .sort({ createdAt: -1 })
    .lean()

  res.json(stream || null)
})

export const createOrUpdateStream = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    youtubeUrl,
    isLive,
    scheduledAt,
  } = req.body

  let stream = await LiveStream.findOne().sort({ createdAt: -1 })

  if (!stream) {
    stream = await LiveStream.create({
      title,
      description: description || '',
      youtubeUrl,
      isLive: !!isLive,
      scheduledAt: scheduledAt || null,
    })

    return res.status(201).json(stream)
  }

  stream.title = title
  stream.description = description || ''
  stream.youtubeUrl = youtubeUrl
  stream.isLive = !!isLive
  stream.scheduledAt = scheduledAt || null

  await stream.save()

  res.json(stream)
})
