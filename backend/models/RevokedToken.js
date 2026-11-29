import mongoose from 'mongoose'

const revokedTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true, index: true },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: '7d' },
    },
  },
  { timestamps: true },
)

export const RevokedToken = mongoose.model('RevokedToken', revokedTokenSchema)
