import { useState } from 'react'
import {
  HeartHandshake,
  CheckCircle2,
  Loader2,
  Sparkles,
  Send,
  Upload,
  X,
  User,
} from 'lucide-react'
import { PageTransition } from '@/components/common/PageTransition'
import { SectionHero } from '@/components/ui/SectionHero'
import { SEO } from '@/components/common/SEO'
import { RevealPage } from '@/components/ui/shared'
import { images } from '@/utils/images'
import { contentService } from '@/services/contentService'

const ministryOptions = [
  'Youth Ministry',
  'Village Outreach Ministry',
  'Sunday School',
  "Women's & Men's Ministry",
  'Praise & Worship / Music',
  'Media, Audio & Livestream',
  'Hospitality & Ushers',
  'Intercessory Prayer Team',
]

const initialFormState = {
  fullName: '',
  dob: '',
  gender: 'Male',
  phone: '',
  whatsappNumber: '',
  sameAsMobile: false,
  email: '',
  address: '',
  isNewMember: false,
  baptized: false,
  previousChurchName: '',
  pastorName: '',
  educationProfession: '',
  skills: '',
  experience: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  ministries: [],
}

export default function Volunteer() {
  const [formData, setFormData] = useState(initialFormState)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WebP).')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Photo must be 5 MB or smaller.')
      return
    }

    setErrorMsg('')
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPhotoPreview(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.readAsDataURL(file)
  }

  const clearPhoto = () => {
    setPhotoFile(null)
    setPhotoPreview('')
  }

  const handleCheckboxMinistry = (ministry) => {
    setFormData((prev) => {
      const exists = prev.ministries.includes(ministry)
      const updated = exists
        ? prev.ministries.filter((m) => m !== ministry)
        : [...prev.ministries, ministry]
      return { ...prev, ministries: updated }
    })
  }

  const handleMobileChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      phone: value,
      whatsappNumber: prev.sameAsMobile ? value : prev.whatsappNumber,
    }))
  }

  const handleSameAsMobileToggle = (checked) => {
    setFormData((prev) => ({
      ...prev,
      sameAsMobile: checked,
      whatsappNumber: checked ? prev.phone : prev.whatsappNumber,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    try {
      setLoading(true)

      let uploadedPhotoUrl
      if (photoFile) {
        const uploadRes = await contentService.uploadVolunteerPhoto(photoFile)
        uploadedPhotoUrl = uploadRes?.url
      }

      await contentService.applyVolunteer({
        fullName: formData.fullName.trim(),
        dob: formData.dob || undefined,
        gender: formData.gender,
        phone: formData.phone.trim(),
        whatsappNumber: (formData.sameAsMobile ? formData.phone : formData.whatsappNumber).trim() || undefined,
        email: formData.email.trim(),
        address: formData.address.trim() || undefined,
        photoUrl: uploadedPhotoUrl || undefined,
        isNewMember: formData.isNewMember,
        baptized: formData.baptized,
        previousChurchName: formData.previousChurchName.trim() || undefined,
        pastorName: formData.pastorName.trim() || undefined,
        educationProfession: formData.educationProfession.trim() || undefined,
        skills: formData.skills.trim() || undefined,
        experience: formData.experience.trim() || undefined,
        emergencyContact:
          formData.emergencyContactName.trim() || formData.emergencyContactPhone.trim()
            ? {
                name: formData.emergencyContactName.trim() || undefined,
                phone: formData.emergencyContactPhone.trim() || undefined,
              }
            : undefined,
        ministries: formData.ministries.length ? formData.ministries : undefined,
      })

      setSubmitted(true)
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || err?.message || 'Failed to submit registration.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSubmitted(false)
    setFormData(initialFormState)
    clearPhoto()
    setErrorMsg('')
  }

  return (
    <PageTransition>
      <SEO
        title="Volunteer Registration"
        path="/volunteer"
        description="Register as a volunteer and discover how your gifts can serve the church family and community at Bethesda Temple."
      />

      <RevealPage>
        <SectionHero
          eyebrow="Volunteers"
          title="Use your gifts to serve Christ and bless others."
          copy="Whether welcoming visitors, teaching children, supporting village outreach, or helping with media and prayer, every servant is valued here."
          image={images.volunteers}
        />

        <section className="container-soft py-16" aria-labelledby="volunteer-heading">
          {submitted ? (
            <div className="card mx-auto max-w-2xl p-10 text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="font-display text-4xl font-semibold text-[var(--color-ink)]">
                Registration Received!
              </h2>
              <p className="mt-4 leading-7 text-[var(--color-ink-muted)]">
                Thank you for registering to serve with Bethesda Temple. Our pastoral team will
                review your details and reach out to you soon.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-primary mt-8 inline-flex"
              >
                Submit another registration
              </button>
            </div>
          ) : (
            <div className="card mx-auto max-w-3xl p-8 md:p-12">
              <div className="mb-8 flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-accent-pale)] text-[var(--color-accent)]">
                  <HeartHandshake size={24} />
                </div>
                <div>
                  <h2
                    id="volunteer-heading"
                    className="font-display text-3xl font-semibold text-[var(--color-ink)]"
                  >
                    Volunteer Registration
                  </h2>
                  <p className="text-sm text-[var(--color-ink-muted)]">
                    Complete the registration form below to join our volunteer team.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-8">
                {/* 1. Personal Details */}
                <div>
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 1. Personal Details
                  </h3>

                  {/* Photo Upload */}
                  <div className="mb-6 flex flex-col items-start gap-4 rounded-2xl border border-[var(--color-border)] bg-white/60 p-4 sm:flex-row sm:items-center">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[var(--color-accent-pale)] bg-[var(--color-surface-warm)] flex items-center justify-center">
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Volunteer preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={30} className="text-[var(--color-ink-faint)]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                        Volunteer Photo
                      </label>
                      <p className="text-xs text-[var(--color-ink-muted)] mb-2.5">
                        Upload a clear passport-style or recent photo (JPG, PNG, WebP up to 5 MB).
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]">
                          <Upload size={14} />
                          {photoPreview ? 'Change Photo' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            className="hidden"
                          />
                        </label>
                        {photoPreview && (
                          <button
                            type="button"
                            onClick={clearPhoto}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                          >
                            <X size={14} /> Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="Enter your full name"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Gender
                      </label>
                      <select
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        className="form-field"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => handleMobileChange(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label className="text-xs font-semibold text-[var(--color-ink)]">
                          WhatsApp Number
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                          <input
                            type="checkbox"
                            checked={formData.sameAsMobile}
                            onChange={(e) => handleSameAsMobileToggle(e.target.checked)}
                            className="h-3.5 w-3.5 rounded accent-[var(--color-accent)]"
                          />
                          Same as Mobile
                        </label>
                      </div>
                      <input
                        type="tel"
                        value={formData.whatsappNumber}
                        disabled={formData.sameAsMobile}
                        onChange={(e) =>
                          setFormData({ ...formData, whatsappNumber: e.target.value })
                        }
                        placeholder="+91 XXXXX XXXXX"
                        className="form-field disabled:opacity-60"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="your@email.com"
                        className="form-field"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Residential Address
                      </label>
                      <textarea
                        rows={2}
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="House/Flat No., Street, Area, City, Pin Code"
                        className="form-field resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Church Details */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 2. Church Details
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <span className="mb-2 block text-xs font-semibold text-[var(--color-ink)]">
                        Are you a new member?
                      </span>
                      <div className="flex gap-3">
                        {[
                          { label: 'Yes', value: true },
                          { label: 'No', value: false },
                        ].map((opt) => (
                          <label
                            key={`new-member-${opt.label}`}
                            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition ${
                              formData.isNewMember === opt.value
                                ? 'border-[var(--color-accent)] bg-[var(--color-accent-pale)]/60 text-[var(--color-ink)]'
                                : 'border-[var(--color-border)] bg-white/70 text-[var(--color-ink-muted)] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="isNewMember"
                              checked={formData.isNewMember === opt.value}
                              onChange={() =>
                                setFormData({ ...formData, isNewMember: opt.value })
                              }
                              className="accent-[var(--color-accent)]"
                            />
                            {opt.label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="mb-2 block text-xs font-semibold text-[var(--color-ink)]">
                        Have you been baptised?
                      </span>
                      <div className="flex gap-3">
                        {[
                          { label: 'Yes', value: true },
                          { label: 'No', value: false },
                        ].map((opt) => (
                          <label
                            key={`baptized-${opt.label}`}
                            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition ${
                              formData.baptized === opt.value
                                ? 'border-[var(--color-accent)] bg-[var(--color-accent-pale)]/60 text-[var(--color-ink)]'
                                : 'border-[var(--color-border)] bg-white/70 text-[var(--color-ink-muted)] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="baptized"
                              checked={formData.baptized === opt.value}
                              onChange={() => setFormData({ ...formData, baptized: opt.value })}
                              className="accent-[var(--color-accent)]"
                            />
                            {opt.label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Previous Church Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.previousChurchName}
                        onChange={(e) =>
                          setFormData({ ...formData, previousChurchName: e.target.value })
                        }
                        placeholder="If applicable"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Pastor Name
                      </label>
                      <input
                        type="text"
                        value={formData.pastorName}
                        onChange={(e) => setFormData({ ...formData, pastorName: e.target.value })}
                        placeholder="Name of your pastor"
                        className="form-field"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Skills & Experience */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 3. Skills & Experience
                  </h3>
                  <div className="grid gap-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Education / Profession
                      </label>
                      <input
                        type="text"
                        value={formData.educationProfession}
                        onChange={(e) =>
                          setFormData({ ...formData, educationProfession: e.target.value })
                        }
                        placeholder="e.g. B.Com, Software Engineer, Teacher, Student..."
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Skills and Talents
                      </label>
                      <input
                        type="text"
                        value={formData.skills}
                        onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                        placeholder="e.g. Music, A/V, Teaching, Hospitality, Driving, Cooking..."
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Previous Volunteer Experience
                      </label>
                      <textarea
                        rows={3}
                        value={formData.experience}
                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                        placeholder="Share any previous church or community volunteer experience..."
                        className="form-field resize-none"
                      />
                    </div>

                    <div>
                      <span className="mb-2 block text-xs font-semibold text-[var(--color-ink)]">
                        Ministry Areas of Interest (Optional)
                      </span>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {ministryOptions.map((ministry) => {
                          const checked = formData.ministries.includes(ministry)
                          return (
                            <label
                              key={ministry}
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                                checked
                                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-pale)]/50'
                                  : 'border-[var(--color-border)] bg-white/70 hover:bg-white'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => handleCheckboxMinistry(ministry)}
                                className="h-4 w-4 rounded accent-[var(--color-accent)]"
                              />
                              <span className="text-sm font-medium text-[var(--color-ink)]">
                                {ministry}
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Emergency Contact */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 4. Emergency Contact
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Contact Person
                      </label>
                      <input
                        type="text"
                        value={formData.emergencyContactName}
                        onChange={(e) =>
                          setFormData({ ...formData, emergencyContactName: e.target.value })
                        }
                        placeholder="Full name of emergency contact"
                        className="form-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Contact Number
                      </label>
                      <input
                        type="tel"
                        value={formData.emergencyContactPhone}
                        onChange={(e) =>
                          setFormData({ ...formData, emergencyContactPhone: e.target.value })
                        }
                        placeholder="+91 XXXXX XXXXX"
                        className="form-field"
                      />
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-base"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Submitting registration...
                    </>
                  ) : (
                    <>
                      <Send size={18} /> Submit Volunteer Registration
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </section>
      </RevealPage>
    </PageTransition>
  )
}
