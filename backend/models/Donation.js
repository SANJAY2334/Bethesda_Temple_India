import mongoose from 'mongoose'

const donationSchema = new mongoose.Schema(
  {
    donorName: { type: String, trim: true, default: 'Anonymous' },
    donorEmail: { type: String, lowercase: true, trim: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },
    purpose: { type: String, default: 'General Fund' },
    paymentMethod: {
      type: String,
      enum: ['upi', 'razorpay', 'offline', 'bank_transfer'],
      default: 'upi',
    },
    transactionRef: { type: String, trim: true },
    razorpayOrderId: { type: String, index: true, unique: true, sparse: true },
    razorpayPaymentId: String,
    razorpaySignature: String,
    status: {
      type: String,
      enum: ['pending', 'created', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    notes: String,
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true },
)

export const Donation = mongoose.model('Donation', donationSchema)
