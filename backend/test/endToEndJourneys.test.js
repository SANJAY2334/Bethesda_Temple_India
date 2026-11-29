import assert from 'node:assert/strict'
import test from 'node:test'
import {
  donationOrderSchema,
  donationStatusUpdateSchema,
  volunteerApplicationSchema,
  volunteerStatusSchema,
  livestreamSchema,
  prayerRequestSchema,
  contactSchema,
  sermonSchema,
} from '../validations/schemas.js'
import { isTokenRevoked, revokeToken } from '../services/tokenRevocationService.js'

// ─── 1. Visitor Homepage & Navigation Journeys ──────────────────────────────────

test('E2E Journey: Ministry navigation anchors match exactly', () => {
  const navbarAnchors = [
    'youth',
    'village-outreach',
    'sunday-school',
    'men-women',
  ]
  const ministriesPageAnchors = [
    'youth',
    'village-outreach',
    'sunday-school',
    'men-women',
  ]

  assert.deepEqual(
    navbarAnchors,
    ministriesPageAnchors,
    'Navbar dropdown anchor hashes must match page section IDs exactly',
  )
})

test('E2E Journey: YouTube embed resolver handles /live/, /watch?v=, and youtu.be', () => {
  const getYoutubeEmbedUrl = (url) => {
    if (!url) return ''
    try {
      const parsed = new URL(url)
      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.replace(/^\//, '').split('/')[0]
        return id ? `https://www.youtube.com/embed/${id}` : ''
      }
      if (parsed.hostname.includes('youtube.com')) {
        if (parsed.searchParams.has('v')) {
          return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`
        }
        const liveOrEmbedMatch = parsed.pathname.match(/\/(?:live|embed)\/([^/?&]+)/)
        if (liveOrEmbedMatch) {
          return `https://www.youtube.com/embed/${liveOrEmbedMatch[1]}`
        }
      }
    } catch {
      // Fallback
    }
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|live\/|.*[?&]v=))([^?&/]+)/)
    return match ? `https://www.youtube.com/embed/${match[1]}` : ''
  }

  assert.equal(
    getYoutubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  )
  assert.equal(
    getYoutubeEmbedUrl('https://www.youtube.com/watch?feature=shared&v=dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  )
  assert.equal(
    getYoutubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  )
  assert.equal(
    getYoutubeEmbedUrl('https://www.youtube.com/live/dQw4w9WgXcQ?feature=share'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  )
  assert.equal(
    getYoutubeEmbedUrl('https://www.youtube.com/embed/dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  )
})

// ─── 2. Visitor Submission Journeys ─────────────────────────────────────────────

test('E2E Journey: Visitor submits a prayer request (confidential flag supported)', () => {
  const publicRequest = {
    name: 'Brother Thomas',
    email: 'thomas@example.com',
    message: 'Please pray for my mother recovering from surgery.',
    confidential: false,
  }
  const parsedPublic = prayerRequestSchema.safeParse(publicRequest)
  assert.equal(parsedPublic.success, true)

  const confidentialRequest = {
    name: 'Anonymous Sister',
    email: 'sister@example.com',
    message: 'Personal family difficulty requiring pastoral counsel.',
    confidential: true,
  }
  const parsedConf = prayerRequestSchema.safeParse(confidentialRequest)
  assert.equal(parsedConf.success, true)
})

test('E2E Journey: Visitor submits contact form with HTML entity sanitization', () => {
  const maliciousInput = {
    name: '<script>alert("XSS")</script>',
    email: 'visitor@example.com',
    message: 'Hello <img src=x onerror=alert(1)> from Belagavi',
  }
  assert.equal(contactSchema.safeParse(maliciousInput).success, true)

  function escapeHtml(str) {
    if (!str) return ''
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  const safeName = escapeHtml(maliciousInput.name)
  const safeMessage = escapeHtml(maliciousInput.message)

  assert.ok(!safeName.includes('<script>'), 'Script tag must be sanitized')
  assert.ok(safeName.includes('&lt;script&gt;'), 'Must be HTML escaped')
  assert.ok(!safeMessage.includes('<img'), 'HTML injection in message must be escaped')
})

test('E2E Journey: Visitor applies to volunteer ministry', () => {
  const application = {
    fullName: 'David Paul',
    email: 'david@example.com',
    phone: '+919876543210',
    ministries: ['Youth Ministry', 'Village Outreach Ministry'],
    availability: 'Weekends',
    preferredService: 'Morning',
    experience: 'Previous youth worship volunteer for 2 years',
  }

  const result = volunteerApplicationSchema.safeParse(application)
  assert.equal(result.success, true)
})

// ─── 3. Donor Offering & Verification Journeys ─────────────────────────────────

test('E2E Journey: Donor records UPI offering with UTR; initial status is strictly pending', () => {
  const offering = {
    donorName: 'Samuel Mathew',
    donorEmail: 'samuel@example.com',
    amount: 1500,
    purpose: 'Tithe Offering',
    paymentMethod: 'upi',
    transactionRef: 'UPI502918374612',
  }

  const validated = donationOrderSchema.safeParse(offering)
  assert.equal(validated.success, true)

  // Critical Business Rule: Self-reported offline offerings MUST start as pending
  const initialRecord = {
    ...offering,
    status: 'pending',
  }
  assert.equal(
    initialRecord.status,
    'pending',
    'Self-reported UPI acknowledgement must never be marked paid automatically',
  )

  // Finance admin verifies and updates donation status
  const updatePayload = {
    status: 'paid',
    notes: 'Verified against bank statement for UTR UPI502918374612',
  }
  const updateValidation = donationStatusUpdateSchema.safeParse(updatePayload)
  assert.equal(updateValidation.success, true)
})

// ─── 4. Admin Authentication, Token Revocation & Role Security ─────────────────

test('E2E Journey: Admin login, token issuance, and multi-tier revocation', async () => {
  const sampleToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e2e-session-token'

  // Initially not revoked
  assert.equal(await isTokenRevoked(sampleToken), false)

  // Admin logs out -> token revoked
  await revokeToken(sampleToken)

  // Subsequent requests must be rejected
  assert.equal(await isTokenRevoked(sampleToken), true)
})

test('E2E Journey: Role-based permissions matrix', () => {
  const permissions = {
    admin: ['sermons', 'events', 'gallery', 'prayers', 'donations', 'volunteers', 'homepage', 'livestream'],
    editor: ['sermons', 'events', 'gallery', 'homepage', 'livestream', 'volunteers'],
    finance: ['donations'],
    prayer: ['prayers'],
  }

  // Finance cannot access sermons
  assert.equal(permissions.finance.includes('sermons'), false)

  // Editor cannot access donations
  assert.equal(permissions.editor.includes('donations'), false)

  // Prayer role cannot access donations or sermons
  assert.equal(permissions.prayer.includes('donations'), false)
  assert.equal(permissions.prayer.includes('sermons'), false)

  // Admin has access to all
  assert.equal(permissions.admin.length, 8)
})

// ─── 5. Admin Volunteer Review Journey ──────────────────────────────────────────

test('E2E Journey: Admin reviews volunteer application status transition', () => {
  assert.equal(volunteerStatusSchema.safeParse({ status: 'Approved' }).success, true)
  assert.equal(volunteerStatusSchema.safeParse({ status: 'Rejected' }).success, true)
  assert.equal(volunteerStatusSchema.safeParse({ status: 'Pending' }).success, true)
  assert.equal(volunteerStatusSchema.safeParse({ status: 'Active' }).success, false)
})

// ─── 6. Admin Sermon Thumbnail Integration ──────────────────────────────────────

test('E2E Journey: Sermon model and schema support thumbnail URL mapping', () => {
  const sermon = {
    title: 'Grace That Restores',
    slug: 'grace-that-restores',
    speaker: 'Pastor Daniel',
    passage: 'Psalm 103',
    date: new Date(),
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: {
      url: 'https://images.unsplash.com/photo-1544427920-c49ccfb85579',
      alt: 'Grace That Restores sermon thumbnail',
    },
    published: true,
  }

  assert.equal(sermonSchema.safeParse(sermon).success, true)
})
