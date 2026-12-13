import { useState } from 'react'
import { Copy, HeartHandshake, Shield, CheckCircle2, Loader2, Check, AlertCircle } from 'lucide-react'
import { PageTransition } from '@/components/common/PageTransition'
import { SectionHero } from '@/components/ui/SectionHero'
import { SEO } from '@/components/common/SEO'
import { RevealPage } from '@/components/ui/shared'
import { images } from '@/utils/images'
import donationQR from '@/assets/images/donation-qr.jpeg'
import { contentService } from '@/services/contentService'

const UPI_ID = 'paulhiremath-3@okhdfcbank'

const offeringTypes = [
  'Jesus Feeds Offering (Minimum ₹500)',
  'Tithe Offering',
  'Birthday Offering',
  'Wedding Anniversary Offering',
  'Thanksgiving Offering',
  'Special Offering',
]

export default function Donations() {
  const [copied, setCopied] = useState(false)
  const [formData, setFormData] = useState({
    donorName: '',
    donorEmail: '',
    amount: '',
    purpose: offeringTypes[0],
    transactionRef: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [recordSuccess, setRecordSuccess] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const copyUPI = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID)
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch {
      alert('Unable to copy UPI ID. Please copy it manually: ' + UPI_ID)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setRecordSuccess(false)

    const donorName = formData.donorName.trim()
    const donorEmail = formData.donorEmail.trim()
    const amount = Number(formData.amount)
    const purpose = formData.purpose.trim()
    const transactionRef = formData.transactionRef.trim()

    if (!donorName || !donorEmail || !Number.isFinite(amount) || amount < 1 || !purpose || !transactionRef) {
      setSubmitError('Please fill in all mandatory fields before submitting.')
      return
    }

    setSubmitting(true)

    try {
      await contentService.donate({
        donorName,
        donorEmail,
        amount,
        purpose,
        paymentMethod: 'upi',
        transactionRef,
      })
      setRecordSuccess(true)
      setFormData({
        donorName: '',
        donorEmail: '',
        amount: '',
        purpose: offeringTypes[0],
        transactionRef: '',
      })
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || err?.message || 'Failed to record donation.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageTransition>
      <SEO
        title="Donations"
        path="/donations"
        description="Support ministry, outreach, worship, discipleship, and community care through your offerings."
      />

      <RevealPage>
        <SectionHero
          eyebrow="Giving"
          title="Generosity that becomes worship and care."
          copy="Your offerings support worship services, discipleship, outreach ministries, pastoral care, and community initiatives."
          image={images.volunteers}
        />

        <section
          className="container-soft py-16"
          aria-labelledby="giving-heading"
        >
          <div className="grid gap-8 lg:grid-cols-2">
            {/* QR Section */}
            <div className="card p-8 text-center">
              <div className="mb-5 flex justify-center">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-accent-pale)]">
                  <HeartHandshake
                    size={24}
                    className="text-[var(--color-accent)]"
                  />
                </div>
              </div>

              <h2
                id="giving-heading"
                className="font-display text-3xl font-semibold text-[var(--color-ink)]"
              >
                Scan to Give
              </h2>

              <p className="mt-3 leading-7 text-[var(--color-ink-muted)]">
                Use any UPI application to make your offering securely.
              </p>

              <img
                src={donationQR}
                alt="Church Donation QR Code"
                className="mx-auto mt-8 w-full max-w-sm rounded-2xl border border-[var(--color-border)] shadow-sm"
              />

              <div className="mt-8 rounded-xl border border-[var(--color-border)] p-4 bg-white/70">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">
                  Official UPI ID
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <code className="rounded-lg bg-[var(--color-surface-warm)] px-3 py-2 text-sm font-mono text-[var(--color-ink)]">
                    {UPI_ID}
                  </code>

                  <button
                    type="button"
                    onClick={copyUPI}
                    className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium hover:bg-[var(--color-surface-warm)] transition"
                    aria-label="Copy UPI ID"
                  >
                    {copied ? (
                      <>
                        <Check size={16} className="text-emerald-600" />
                        <span className="text-emerald-600 text-xs font-semibold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        <span className="text-xs">Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="mt-5 text-sm text-[var(--color-ink-faint)]">
                Google Pay • PhonePe • Paytm • BHIM • Any UPI App
              </p>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[var(--color-ink-faint)]">
                <Shield size={14} />
                Secure UPI Payments
              </div>
            </div>

            {/* Offerings and Record Section */}
            <div className="card p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
                  Offering Categories
                </h3>

                <p className="mt-3 leading-7 text-[var(--color-ink-muted)]">
                  Kindly select the appropriate category while making your offering.
                </p>

                <ul className="mt-6 space-y-3">
                  {offeringTypes.map((offering) => (
                    <li
                      key={offering}
                      className="rounded-xl border border-[var(--color-border)] p-3 text-sm font-medium transition hover:border-[var(--color-accent)] bg-white/50"
                    >
                      {offering}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Giving Acknowledgement Form */}
              <div className="mt-8 rounded-2xl bg-[var(--color-surface-warm)] p-6 border-2 border-[var(--color-accent)]/40 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                    Acknowledge Your Offering
                  </h4>
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800 border border-amber-300">
                    Mandatory
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-[var(--color-ink-muted)]">
                  Submit your details after making an offering for church records and acknowledgement.
                </p>

                <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
                  <p>
                    <span className="font-semibold">All fields are mandatory:</span> Please complete every field marked with <span className="font-semibold text-red-600">*</span> after your UPI payment so we can verify and acknowledge your offering.
                  </p>
                </div>

                {recordSuccess ? (
                  <div className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 text-sm">
                    <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-semibold">Offering Details Received!</p>
                      <p className="text-xs mt-0.5 text-emerald-700">Thank you for your generous heart. A member of our team will record and acknowledge your contribution.</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-[var(--color-ink)] block mb-1">
                          Your Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.donorName}
                          onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
                          placeholder="Your name or family name"
                          className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[var(--color-ink)] block mb-1">
                          Email Address <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.donorEmail}
                          onChange={(e) => setFormData({ ...formData, donorEmail: e.target.value })}
                          placeholder="donor@example.com"
                          className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-[var(--color-ink)] block mb-1">
                          Amount (₹ INR) <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          placeholder="Amount in ₹"
                          className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[var(--color-ink)] block mb-1">
                          Offering Category <span className="text-red-600">*</span>
                        </label>
                        <select
                          required
                          value={formData.purpose}
                          onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                          className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                        >
                          {offeringTypes.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[var(--color-ink)] block mb-1">
                        UPI Reference / UTR Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.transactionRef}
                        onChange={(e) => setFormData({ ...formData, transactionRef: e.target.value })}
                        placeholder="e.g. 12-digit UPI transaction ID from your app"
                        className="w-full rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                      />
                    </div>

                    {submitError && (
                      <p className="text-xs font-medium text-red-600 mt-1">{submitError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary mt-2 w-full justify-center text-sm py-2.5 flex items-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" /> Recording...
                        </>
                      ) : (
                        'Submit Offering Record'
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </RevealPage>
    </PageTransition>
  )
}
