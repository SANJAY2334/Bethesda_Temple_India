import assert from 'node:assert/strict'
import test from 'node:test'
import {
  loginSchema,
  donationOrderSchema,
  prayerRequestSchema,
  contactSchema,
  volunteerApplicationSchema,
  volunteerStatusSchema,
  matrimonialProfileSchema,
  matrimonialStatusSchema,
  livestreamSchema,
  donationStatusUpdateSchema,
} from '../validations/schemas.js'

test('Validation: loginSchema requires strong passwords', () => {
  const weakPassword = { email: 'test@example.com', password: '12345678' }
  const result = loginSchema.safeParse(weakPassword)
  assert.equal(result.success, false, 'Should reject 8-char password')
  assert.match(result.error.issues[0].message, /12 characters/)
})

test('Validation: loginSchema accepts strong passwords', () => {
  const strongPassword = { email: 'test@example.com', password: 'SecurePassword123!' }
  const result = loginSchema.safeParse(strongPassword)
  assert.equal(result.success, true, 'Should accept 12+ char passwords')
})

test('Validation: donationOrderSchema requires email', () => {
  const noEmail = { amount: 100 }
  const result = donationOrderSchema.safeParse(noEmail)
  assert.equal(result.success, false, 'Should require email')
})

test('Validation: donationOrderSchema requires valid email', () => {
  const badEmail = { donorEmail: 'not-an-email', amount: 100 }
  const result = donationOrderSchema.safeParse(badEmail)
  assert.equal(result.success, false, 'Should require valid email')
})

test('Validation: donationOrderSchema accepts valid donation', () => {
  const valid = { donorEmail: 'donor@church.com', amount: 500 }
  const result = donationOrderSchema.safeParse(valid)
  assert.equal(result.success, true, 'Should accept valid donation')
})

test('Validation: prayerRequestSchema requires message', () => {
  const noMessage = { name: 'John', email: 'john@example.com' }
  const result = prayerRequestSchema.safeParse(noMessage)
  assert.equal(result.success, false, 'Should require message')
})

test('Validation: prayerRequestSchema requires min 8 char message', () => {
  const shortMsg = { name: 'John', email: 'john@example.com', message: 'short' }
  const result = prayerRequestSchema.safeParse(shortMsg)
  assert.equal(result.success, false, 'Should require 8+ char message')
})

test('Validation: contactSchema requires valid email', () => {
  const noEmail = { name: 'John', message: 'Hello world message here' }
  const result = contactSchema.safeParse(noEmail)
  assert.equal(result.success, false, 'Should require email')
})

test('Validation: contactSchema requires minimum message length', () => {
  const shortMsg = { name: 'John', email: 'john@example.com', message: 'short' }
  const result = contactSchema.safeParse(shortMsg)
  assert.equal(result.success, false, 'Should require 8+ char message')
})

test('Validation: volunteerApplicationSchema validates required fields', () => {
  const invalid = { fullName: 'J' }
  const res = volunteerApplicationSchema.safeParse(invalid)
  assert.equal(res.success, false, 'Should fail without email and phone')

  const valid = {
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+91 9876543210',
    ministries: ['Youth Ministry', 'Sunday School'],
    availability: 'Weekends',
  }
  const validRes = volunteerApplicationSchema.safeParse(valid)
  assert.equal(validRes.success, true, 'Valid volunteer application should pass')
})

test('Validation: volunteerStatusSchema validates status enum', () => {
  assert.equal(volunteerStatusSchema.safeParse({ status: 'Approved' }).success, true)
  assert.equal(volunteerStatusSchema.safeParse({ status: 'Rejected' }).success, true)
  assert.equal(volunteerStatusSchema.safeParse({ status: 'InvalidStatus' }).success, false)
})

test('Validation: donationStatusUpdateSchema validates status and notes', () => {
  assert.equal(donationStatusUpdateSchema.safeParse({ status: 'paid' }).success, true)
  assert.equal(donationStatusUpdateSchema.safeParse({ status: 'failed' }).success, true)
  assert.equal(donationStatusUpdateSchema.safeParse({ status: 'refunded' }).success, true)
  assert.equal(donationStatusUpdateSchema.safeParse({ status: 'unknown' }).success, false)
  assert.equal(
    donationStatusUpdateSchema.safeParse({ status: 'paid', notes: 'Reconciled via Bank UTR' }).success,
    true,
  )
})

test('Validation: donationOrderSchema supports offline UPI reference and paymentMethod', () => {
  const donation = {
    donorEmail: 'donor@example.com',
    amount: 500,
    paymentMethod: 'upi',
    transactionRef: 'UPI123456789012',
    purpose: 'Tithe Offering',
  }
  assert.equal(donationOrderSchema.safeParse(donation).success, true)
})

test('Validation: livestreamSchema requires title and valid youtube URL', () => {
  const invalid = { title: 'T', youtubeUrl: 'not-a-url' }
  assert.equal(livestreamSchema.safeParse(invalid).success, false)

  const valid = {
    title: 'Sunday Worship Service Live',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    isLive: true,
  }
  assert.equal(livestreamSchema.safeParse(valid).success, true)
})

test('Validation: volunteerApplicationSchema accepts full volunteer registration payload', () => {
  const fullPayload = {
    fullName: 'Grace Thomas',
    dob: '1998-05-14',
    gender: 'Female',
    phone: '+91 9876543210',
    whatsappNumber: '+91 9876543210',
    email: 'grace@example.com',
    address: '123 Church Road, Belagavi',
    photoUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    isNewMember: true,
    baptized: true,
    previousChurchName: 'New Life Fellowship',
    pastorName: 'Pastor Samuel',
    educationProfession: 'B.Tech / Software Engineer',
    skills: 'Worship leading, Keyboard',
    experience: '3 years in youth choir',
    emergencyContact: {
      name: 'John Thomas',
      phone: '+91 9123456789',
    },
  }
  assert.equal(volunteerApplicationSchema.safeParse(fullPayload).success, true)
})

test('Validation: matrimonialProfileSchema requires declarations and valid contact details', () => {
  const validProfile = {
    fullName: 'Daniel Isaac',
    dob: '1997-04-12',
    age: 29,
    gender: 'Male',
    maritalStatus: 'Never Married',
    height: "5'9\"",
    currentLocation: 'Belagavi, Karnataka',
    mobileNumber: '+91 9876543210',
    email: 'daniel@example.com',
    preferredContactPerson: 'Self',
    denomination: 'Pentecostal',
    baptismStatus: 'Baptized',
    declarations: {
      accurateInfo: true,
      consentCollection: true,
      authorizeSharing: true,
      privacyUnderstood: true,
    },
  }
  assert.equal(matrimonialProfileSchema.safeParse(validProfile).success, true)

  const missingDeclaration = {
    ...validProfile,
    declarations: { ...validProfile.declarations, privacyUnderstood: false },
  }
  assert.equal(matrimonialProfileSchema.safeParse(missingDeclaration).success, false)
  assert.equal(matrimonialStatusSchema.safeParse({ status: 'Approved' }).success, true)
  assert.equal(matrimonialStatusSchema.safeParse({ status: 'Invalid' }).success, false)
})
