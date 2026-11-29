import crypto from 'crypto'
import asyncHandler from 'express-async-handler'
import Razorpay from 'razorpay'
import { Donation } from '../models/Donation.js'
import { logger } from '../utils/logger.js'

function getRazorpay() {
  if (
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET &&
    !process.env.RAZORPAY_KEY_ID.includes('xxxxx')
  ) {
    return new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  }
  return null
}

export const createDonationOrder = asyncHandler(async (req, res) => {
  const { donorName, donorEmail, amount, purpose, paymentMethod, transactionRef, notes } = req.body

  const donation = new Donation({
    donorName: donorName?.trim() || 'Anonymous',
    donorEmail: donorEmail?.trim()?.toLowerCase(),
    amount: Number(amount),
    purpose: purpose?.trim() || 'General Offering',
    paymentMethod: paymentMethod || 'upi',
    transactionRef: transactionRef?.trim(),
    notes: notes?.trim(),
    status: 'pending',
  })

  const razorpay = getRazorpay()

  if (razorpay) {
    try {
      const order = await razorpay.orders.create({
        amount: Math.round(Number(amount) * 100), // in paise
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`,
        notes: {
          donorEmail: donation.donorEmail,
          purpose: donation.purpose,
        },
      })

      donation.razorpayOrderId = order.id
      await donation.save()

      return res.status(201).json({
        success: true,
        orderId: order.id,
        amount: donation.amount,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        donation,
      })
    } catch (error) {
      logger.error('Razorpay order creation failed:', error)
      // Fallback: save donation record without Razorpay order
      await donation.save()
      return res.status(201).json({
        success: true,
        message: 'Donation recorded (offline mode)',
        donation,
      })
    }
  }

  // UPI / Offline / Direct record
  await donation.save()

  res.status(201).json({
    success: true,
    message: 'Donation recorded successfully.',
    donation,
  })
})

export const verifyDonation = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body

  if (!process.env.RAZORPAY_KEY_SECRET) {
    res.status(400)
    throw new Error('Razorpay secret is not configured.')
  }

  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex')

  if (generatedSignature !== razorpaySignature) {
    res.status(400)
    throw new Error('Invalid payment signature verification failed.')
  }

  const donation = await Donation.findOneAndUpdate(
    { razorpayOrderId },
    {
      razorpayPaymentId,
      razorpaySignature,
      status: 'paid',
    },
    { new: true },
  )

  if (!donation) {
    res.status(404)
    throw new Error('Donation record not found for this order.')
  }

  res.json({
    success: true,
    message: 'Donation verified successfully.',
    donation,
  })
})

export const listDonations = asyncHandler(async (_req, res) => {
  const donations = await Donation.find().sort({ createdAt: -1 }).lean()
  res.json(donations)
})

export const updateDonationStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body
  const updateFields = {
    status,
    verifiedBy: req.user._id,
    verifiedAt: new Date(),
  }
  if (notes !== undefined) {
    updateFields.notes = notes
  }

  const donation = await Donation.findByIdAndUpdate(
    req.params.id,
    updateFields,
    { new: true, runValidators: true },
  )

  if (!donation) {
    res.status(404)
    throw new Error('Donation record not found')
  }

  res.json({
    success: true,
    message: `Donation status updated to ${status}`,
    donation,
  })
})

export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!webhookSecret) {
    res.status(400)
    throw new Error('Razorpay webhook secret not configured.')
  }

  const signature = req.headers['x-razorpay-signature']
  if (!signature) {
    res.status(400)
    throw new Error('Missing webhook signature.')
  }

  const bodyString = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(bodyString)
    .digest('hex')

  if (signature !== expectedSignature) {
    res.status(400)
    throw new Error('Invalid webhook signature.')
  }

  const event = req.body.event
  const paymentEntity = req.body.payload?.payment?.entity

  if (paymentEntity && event === 'payment.captured') {
    await Donation.findOneAndUpdate(
      { razorpayOrderId: paymentEntity.order_id },
      {
        razorpayPaymentId: paymentEntity.id,
        status: 'paid',
      },
    )
  }

  res.json({ status: 'ok' })
})
