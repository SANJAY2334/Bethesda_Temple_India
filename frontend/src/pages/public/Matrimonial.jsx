import { useMemo, useState } from 'react'
import {
  Heart,
  CheckCircle2,
  Loader2,
  Sparkles,
  Send,
  Upload,
  X,
  User,
  FileText,
  ShieldCheck,
} from 'lucide-react'
import { PageTransition } from '@/components/common/PageTransition'
import { SectionHero } from '@/components/ui/SectionHero'
import { SEO } from '@/components/common/SEO'
import { RevealPage } from '@/components/ui/shared'
import { images } from '@/utils/images'
import { contentService } from '@/services/contentService'

function calculateAge(dobString) {
  if (!dobString) return ''
  const birth = new Date(dobString)
  if (Number.isNaN(birth.getTime())) return ''
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1
  }
  return age >= 0 ? String(age) : ''
}

const initialFormState = {
  // 1. Personal Information
  fullName: '',
  dob: '',
  gender: 'Male',
  maritalStatus: 'Never Married',
  height: '',
  bloodGroup: '',
  currentLocation: '',
  nativePlace: '',

  // 2. Contact Information
  mobileNumber: '',
  whatsappNumber: '',
  sameAsMobile: false,
  email: '',
  residentialAddress: '',
  preferredContactPerson: 'Self',
  contactPersonMobile: '',

  // 3. Educational & Professional Details
  highestQualification: '',
  collegeUniversity: '',
  occupation: '',
  companyOrganization: '',
  annualIncome: '',
  workLocation: '',

  // 4. Christian Faith & Church Details
  denomination: 'Pentecostal',
  churchName: '',
  churchLocation: '',
  pastorName: '',
  baptismStatus: 'Baptized',
  baptismDate: '',
  membershipDuration: '',
  spiritualBackground: '',

  // 5. Family Background
  fatherName: '',
  fatherOccupation: '',
  motherName: '',
  motherOccupation: '',
  siblingsCount: '',
  brothersCount: '',
  sistersCount: '',
  familyNativePlace: '',
  familyChurchDenomination: '',
  familyBackgroundDescription: '',

  // 6. Partner Preferences
  preferredAgeRange: '',
  preferredHeight: '',
  preferredEducation: '',
  preferredOccupation: '',
  preferredLocation: '',
  preferredDenomination: '',
  preferredMaritalStatus: 'Never Married',
  otherExpectations: '',

  // 7. About Yourself
  aboutYourself: '',
  hobbiesInterests: '',
  spiritualValues: '',
  marriageExpectations: '',
  additionalNotes: '',

  // 8. Declarations
  declarations: {
    accurateInfo: false,
    consentCollection: false,
    authorizeSharing: false,
    privacyUnderstood: false,
  },
}

const declarationItems = [
  {
    key: 'accurateInfo',
    label: 'I confirm that the information provided is accurate.',
  },
  {
    key: 'consentCollection',
    label: 'I consent to the church collecting and using my information for matrimonial purposes.',
  },
  {
    key: 'authorizeSharing',
    label:
      'I authorize the church to share my profile with suitable registered candidates, subject to applicable privacy preferences.',
  },
  {
    key: 'privacyUnderstood',
    label: 'I understand that my contact details will not be publicly displayed.',
  },
]

export default function Matrimonial() {
  const [formData, setFormData] = useState(initialFormState)
  const [profilePhotoFile, setProfilePhotoFile] = useState(null)
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('')
  const [baptismCertFile, setBaptismCertFile] = useState(null)
  const [membershipProofFile, setMembershipProofFile] = useState(null)
  const [identityFile, setIdentityFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const calculatedAge = useMemo(() => calculateAge(formData.dob), [formData.dob])

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Profile photograph must be an image (JPG, PNG, or WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Profile photograph must be 5 MB or smaller.')
      return
    }
    setErrorMsg('')
    setProfilePhotoFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setProfilePhotoPreview(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.readAsDataURL(file)
  }

  const handleDocumentChange = (setter, { allowWord = false } = {}) => (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const isImage = file.type.startsWith('image/')
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
    const isWord =
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      /\.(doc|docx)$/i.test(file.name)
    if (!isImage && !isPdf && !(allowWord && isWord)) {
      setErrorMsg(
        allowWord
          ? 'Documents must be an image, Word (.doc/.docx), or PDF file.'
          : 'Documents must be an image or PDF file.',
      )
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Document file must be 5 MB or smaller.')
      return
    }
    setErrorMsg('')
    setter(file)
  }

  const handleMobileChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      mobileNumber: value,
      whatsappNumber: prev.sameAsMobile ? value : prev.whatsappNumber,
    }))
  }

  const handleSameAsMobileToggle = (checked) => {
    setFormData((prev) => ({
      ...prev,
      sameAsMobile: checked,
      whatsappNumber: checked ? prev.mobileNumber : prev.whatsappNumber,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    const allAccepted = Object.values(formData.declarations).every(Boolean)
    if (!allAccepted) {
      setErrorMsg('Please accept all four declarations before submitting.')
      return
    }

    try {
      setLoading(true)

      const uploadOptional = async (file) => {
        if (!file) return undefined
        const res = await contentService.uploadMatrimonialFile(file)
        return res?.url
      }

      const [profilePhotoUrl, baptismCertificateUrl, membershipProofUrl, identityVerificationUrl] =
        await Promise.all([
          uploadOptional(profilePhotoFile),
          uploadOptional(baptismCertFile),
          uploadOptional(membershipProofFile),
          uploadOptional(identityFile),
        ])

      await contentService.submitMatrimonialProfile({
        fullName: formData.fullName.trim(),
        dob: formData.dob || undefined,
        age: calculatedAge ? Number(calculatedAge) : undefined,
        gender: formData.gender,
        maritalStatus: formData.maritalStatus,
        height: formData.height.trim() || undefined,
        bloodGroup: formData.bloodGroup.trim() || undefined,
        currentLocation: formData.currentLocation.trim() || undefined,
        nativePlace: formData.nativePlace.trim() || undefined,
        profilePhotoUrl,

        mobileNumber: formData.mobileNumber.trim(),
        whatsappNumber:
          (formData.sameAsMobile ? formData.mobileNumber : formData.whatsappNumber).trim() ||
          undefined,
        email: formData.email.trim(),
        residentialAddress: formData.residentialAddress.trim() || undefined,
        preferredContactPerson: formData.preferredContactPerson,
        contactPersonMobile: formData.contactPersonMobile.trim() || undefined,

        highestQualification: formData.highestQualification.trim() || undefined,
        collegeUniversity: formData.collegeUniversity.trim() || undefined,
        occupation: formData.occupation.trim() || undefined,
        companyOrganization: formData.companyOrganization.trim() || undefined,
        annualIncome: formData.annualIncome.trim() || undefined,
        workLocation: formData.workLocation.trim() || undefined,

        denomination: formData.denomination,
        churchName: formData.churchName.trim() || undefined,
        churchLocation: formData.churchLocation.trim() || undefined,
        pastorName: formData.pastorName.trim() || undefined,
        baptismStatus: formData.baptismStatus,
        baptismDate: formData.baptismDate || undefined,
        membershipDuration: formData.membershipDuration.trim() || undefined,
        spiritualBackground: formData.spiritualBackground.trim() || undefined,

        fatherName: formData.fatherName.trim() || undefined,
        fatherOccupation: formData.fatherOccupation.trim() || undefined,
        motherName: formData.motherName.trim() || undefined,
        motherOccupation: formData.motherOccupation.trim() || undefined,
        siblingsCount: formData.siblingsCount !== '' ? Number(formData.siblingsCount) : undefined,
        brothersCount: formData.brothersCount !== '' ? Number(formData.brothersCount) : undefined,
        sistersCount: formData.sistersCount !== '' ? Number(formData.sistersCount) : undefined,
        familyNativePlace: formData.familyNativePlace.trim() || undefined,
        familyChurchDenomination: formData.familyChurchDenomination.trim() || undefined,
        familyBackgroundDescription: formData.familyBackgroundDescription.trim() || undefined,

        preferredAgeRange: formData.preferredAgeRange.trim() || undefined,
        preferredHeight: formData.preferredHeight.trim() || undefined,
        preferredEducation: formData.preferredEducation.trim() || undefined,
        preferredOccupation: formData.preferredOccupation.trim() || undefined,
        preferredLocation: formData.preferredLocation.trim() || undefined,
        preferredDenomination: formData.preferredDenomination.trim() || undefined,
        preferredMaritalStatus: formData.preferredMaritalStatus.trim() || undefined,
        otherExpectations: formData.otherExpectations.trim() || undefined,

        aboutYourself: formData.aboutYourself.trim() || undefined,
        hobbiesInterests: formData.hobbiesInterests.trim() || undefined,
        spiritualValues: formData.spiritualValues.trim() || undefined,
        marriageExpectations: formData.marriageExpectations.trim() || undefined,
        additionalNotes: formData.additionalNotes.trim() || undefined,

        baptismCertificateUrl,
        membershipProofUrl,
        identityVerificationUrl,
        declarations: formData.declarations,
      })

      setSubmitted(true)
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || err?.message || 'Failed to submit matrimonial profile.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSubmitted(false)
    setFormData(initialFormState)
    setProfilePhotoFile(null)
    setProfilePhotoPreview('')
    setBaptismCertFile(null)
    setMembershipProofFile(null)
    setIdentityFile(null)
    setErrorMsg('')
  }

  return (
    <PageTransition>
      <SEO
        title="Church Matrimonial Registration"
        path="/matrimonial"
        description="Register your Christian matrimonial profile with Bethesda Temple's pastoral care and privacy protection."
      />

      <RevealPage>
        <SectionHero
          eyebrow="Matrimonial"
          title="Christ-centered fellowship for lifelong covenant."
          copy="Register your profile with our church matrimonial ministry. All contact details remain private and are shared only with pastoral oversight."
          image={images.community}
        />

        <section className="container-soft py-16" aria-labelledby="matrimonial-heading">
          {submitted ? (
            <div className="card mx-auto max-w-2xl p-10 text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={36} />
              </div>
              <h2 className="font-display text-4xl font-semibold text-[var(--color-ink)]">
                Profile Registered!
              </h2>
              <p className="mt-4 leading-7 text-[var(--color-ink-muted)]">
                Thank you for registering with Bethesda Temple Matrimonial. Our pastoral team will
                review your profile and contact you privately regarding suitable matches.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-primary mt-8 inline-flex"
              >
                Submit another profile
              </button>
            </div>
          ) : (
            <div className="card mx-auto max-w-4xl p-6 sm:p-10 md:p-12">
              <div className="mb-8 flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-accent-pale)] text-[var(--color-accent)]">
                  <Heart size={24} />
                </div>
                <div>
                  <h2
                    id="matrimonial-heading"
                    className="font-display text-3xl font-semibold text-[var(--color-ink)]"
                  >
                    Matrimonial Registration Form
                  </h2>
                  <p className="text-sm text-[var(--color-ink-muted)]">
                    Complete all relevant sections below. Your contact details are never displayed publicly.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-10">
                {/* 1. Personal Information */}
                <div>
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 1. Personal Information
                  </h3>

                  {/* Profile Photograph */}
                  <div className="mb-6 flex flex-col items-start gap-4 rounded-2xl border border-[var(--color-border)] bg-white/60 p-4 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--color-accent-pale)] bg-[var(--color-surface-warm)]">
                      {profilePhotoPreview ? (
                        <img
                          src={profilePhotoPreview}
                          alt="Profile preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={30} className="text-[var(--color-ink-faint)]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Profile Photograph
                      </label>
                      <p className="mb-2.5 text-xs text-[var(--color-ink-muted)]">
                        Upload a recent, clear photograph (JPG, PNG, WebP up to 5 MB).
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]">
                          <Upload size={14} />
                          {profilePhotoPreview ? 'Change Photo' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProfilePhotoChange}
                            className="hidden"
                          />
                        </label>
                        {profilePhotoPreview && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfilePhotoFile(null)
                              setProfilePhotoPreview('')
                            }}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                          >
                            <X size={14} /> Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="Enter full name"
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
                        onChange={(e) => updateField('dob', e.target.value)}
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Age (Auto-calculated)
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={calculatedAge ? `${calculatedAge} years` : ''}
                        placeholder="Select Date of Birth"
                        className="form-field bg-slate-50 text-[var(--color-ink-muted)]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Gender
                      </label>
                      <select
                        value={formData.gender}
                        onChange={(e) => updateField('gender', e.target.value)}
                        className="form-field"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Marital Status
                      </label>
                      <select
                        value={formData.maritalStatus}
                        onChange={(e) => updateField('maritalStatus', e.target.value)}
                        className="form-field"
                      >
                        <option value="Never Married">Never Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Height
                      </label>
                      <input
                        type="text"
                        value={formData.height}
                        onChange={(e) => updateField('height', e.target.value)}
                        placeholder="e.g. 5'8&quot; or 173 cm"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Blood Group (Optional)
                      </label>
                      <select
                        value={formData.bloodGroup}
                        onChange={(e) => updateField('bloodGroup', e.target.value)}
                        className="form-field"
                      >
                        <option value="">Select (Optional)</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Current Location (City, State)
                      </label>
                      <input
                        type="text"
                        value={formData.currentLocation}
                        onChange={(e) => updateField('currentLocation', e.target.value)}
                        placeholder="e.g. Belagavi, Karnataka"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Native Place
                      </label>
                      <input
                        type="text"
                        value={formData.nativePlace}
                        onChange={(e) => updateField('nativePlace', e.target.value)}
                        placeholder="Hometown / Native place"
                        className="form-field"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Contact Information */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 2. Contact Information
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.mobileNumber}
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
                        onChange={(e) => updateField('whatsappNumber', e.target.value)}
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
                        onChange={(e) => updateField('email', e.target.value)}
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
                        value={formData.residentialAddress}
                        onChange={(e) => updateField('residentialAddress', e.target.value)}
                        placeholder="Complete residential address"
                        className="form-field resize-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Contact Person
                      </label>
                      <select
                        value={formData.preferredContactPerson}
                        onChange={(e) => updateField('preferredContactPerson', e.target.value)}
                        className="form-field"
                      >
                        <option value="Self">Self</option>
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Guardian">Guardian</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Contact Person&apos;s Mobile Number
                      </label>
                      <input
                        type="tel"
                        value={formData.contactPersonMobile}
                        onChange={(e) => updateField('contactPersonMobile', e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="form-field"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Educational & Professional Details */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 3. Educational &amp; Professional Details
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Highest Educational Qualification
                      </label>
                      <input
                        type="text"
                        value={formData.highestQualification}
                        onChange={(e) => updateField('highestQualification', e.target.value)}
                        placeholder="e.g. B.E., MBA, MBBS, M.Sc."
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        College / University
                      </label>
                      <input
                        type="text"
                        value={formData.collegeUniversity}
                        onChange={(e) => updateField('collegeUniversity', e.target.value)}
                        placeholder="Institution name"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Occupation
                      </label>
                      <input
                        type="text"
                        value={formData.occupation}
                        onChange={(e) => updateField('occupation', e.target.value)}
                        placeholder="Job title / Profession"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Company / Organization
                      </label>
                      <input
                        type="text"
                        value={formData.companyOrganization}
                        onChange={(e) => updateField('companyOrganization', e.target.value)}
                        placeholder="Employer / Organization name"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Annual Income (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.annualIncome}
                        onChange={(e) => updateField('annualIncome', e.target.value)}
                        placeholder="e.g. ₹8 LPA (Optional)"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Work Location
                      </label>
                      <input
                        type="text"
                        value={formData.workLocation}
                        onChange={(e) => updateField('workLocation', e.target.value)}
                        placeholder="City / Country"
                        className="form-field"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Christian Faith & Church Details */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 4. Christian Faith &amp; Church Details
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Denomination
                      </label>
                      <select
                        value={formData.denomination}
                        onChange={(e) => updateField('denomination', e.target.value)}
                        className="form-field"
                      >
                        <option value="Baptist">Baptist</option>
                        <option value="CSI">CSI</option>
                        <option value="Pentecostal">Pentecostal</option>
                        <option value="Catholic">Catholic</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Church Name
                      </label>
                      <input
                        type="text"
                        value={formData.churchName}
                        onChange={(e) => updateField('churchName', e.target.value)}
                        placeholder="e.g. Bethesda Temple"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Church Location
                      </label>
                      <input
                        type="text"
                        value={formData.churchLocation}
                        onChange={(e) => updateField('churchLocation', e.target.value)}
                        placeholder="City / Area"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Pastor&apos;s Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.pastorName}
                        onChange={(e) => updateField('pastorName', e.target.value)}
                        placeholder="Name of your pastor"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Baptism Status
                      </label>
                      <select
                        value={formData.baptismStatus}
                        onChange={(e) => updateField('baptismStatus', e.target.value)}
                        className="form-field"
                      >
                        <option value="Baptized">Baptized</option>
                        <option value="Not Baptized">Not Baptized</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Date of Baptism (Optional)
                      </label>
                      <input
                        type="date"
                        value={formData.baptismDate}
                        onChange={(e) => updateField('baptismDate', e.target.value)}
                        className="form-field"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Church Membership Duration
                      </label>
                      <input
                        type="text"
                        value={formData.membershipDuration}
                        onChange={(e) => updateField('membershipDuration', e.target.value)}
                        placeholder="e.g. 5 years"
                        className="form-field"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Spiritual Background / Faith Description
                      </label>
                      <textarea
                        rows={3}
                        value={formData.spiritualBackground}
                        onChange={(e) => updateField('spiritualBackground', e.target.value)}
                        placeholder="Share briefly about your walk with Christ and church involvement..."
                        className="form-field resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Family Background */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 5. Family Background
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Father&apos;s Name
                      </label>
                      <input
                        type="text"
                        value={formData.fatherName}
                        onChange={(e) => updateField('fatherName', e.target.value)}
                        placeholder="Father's full name"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Father&apos;s Occupation
                      </label>
                      <input
                        type="text"
                        value={formData.fatherOccupation}
                        onChange={(e) => updateField('fatherOccupation', e.target.value)}
                        placeholder="Father's occupation"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Mother&apos;s Name
                      </label>
                      <input
                        type="text"
                        value={formData.motherName}
                        onChange={(e) => updateField('motherName', e.target.value)}
                        placeholder="Mother's full name"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Mother&apos;s Occupation
                      </label>
                      <input
                        type="text"
                        value={formData.motherOccupation}
                        onChange={(e) => updateField('motherOccupation', e.target.value)}
                        placeholder="Mother's occupation"
                        className="form-field"
                      />
                    </div>

                    <div className="sm:col-span-2 grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                          Number of Siblings
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formData.siblingsCount}
                          onChange={(e) => updateField('siblingsCount', e.target.value)}
                          placeholder="0"
                          className="form-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                          Number of Brothers
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formData.brothersCount}
                          onChange={(e) => updateField('brothersCount', e.target.value)}
                          placeholder="0"
                          className="form-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                          Number of Sisters
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formData.sistersCount}
                          onChange={(e) => updateField('sistersCount', e.target.value)}
                          placeholder="0"
                          className="form-field"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Family Native Place
                      </label>
                      <input
                        type="text"
                        value={formData.familyNativePlace}
                        onChange={(e) => updateField('familyNativePlace', e.target.value)}
                        placeholder="Family hometown"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Family Church / Denomination
                      </label>
                      <input
                        type="text"
                        value={formData.familyChurchDenomination}
                        onChange={(e) => updateField('familyChurchDenomination', e.target.value)}
                        placeholder="Family church & denomination"
                        className="form-field"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Family Background Description
                      </label>
                      <textarea
                        rows={2}
                        value={formData.familyBackgroundDescription}
                        onChange={(e) =>
                          updateField('familyBackgroundDescription', e.target.value)
                        }
                        placeholder="Brief overview of your family..."
                        className="form-field resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Partner Preferences */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 6. Partner Preferences
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Age Range
                      </label>
                      <input
                        type="text"
                        value={formData.preferredAgeRange}
                        onChange={(e) => updateField('preferredAgeRange', e.target.value)}
                        placeholder="e.g. 24 - 28 years"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Height (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.preferredHeight}
                        onChange={(e) => updateField('preferredHeight', e.target.value)}
                        placeholder="e.g. 5'4&quot; - 5'9&quot;"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Education
                      </label>
                      <input
                        type="text"
                        value={formData.preferredEducation}
                        onChange={(e) => updateField('preferredEducation', e.target.value)}
                        placeholder="e.g. Graduate / Postgraduate"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Occupation
                      </label>
                      <input
                        type="text"
                        value={formData.preferredOccupation}
                        onChange={(e) => updateField('preferredOccupation', e.target.value)}
                        placeholder="Any / Specific profession"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Location
                      </label>
                      <input
                        type="text"
                        value={formData.preferredLocation}
                        onChange={(e) => updateField('preferredLocation', e.target.value)}
                        placeholder="e.g. Karnataka / India / Abroad"
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Denomination
                      </label>
                      <input
                        type="text"
                        value={formData.preferredDenomination}
                        onChange={(e) => updateField('preferredDenomination', e.target.value)}
                        placeholder="e.g. Pentecostal / Baptist / Any"
                        className="form-field"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Preferred Marital Status
                      </label>
                      <select
                        value={formData.preferredMaritalStatus}
                        onChange={(e) => updateField('preferredMaritalStatus', e.target.value)}
                        className="form-field"
                      >
                        <option value="Never Married">Never Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                        <option value="Any">Any</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Other Expectations
                      </label>
                      <textarea
                        rows={2}
                        value={formData.otherExpectations}
                        onChange={(e) => updateField('otherExpectations', e.target.value)}
                        placeholder="Any other partner expectations..."
                        className="form-field resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 7. About Yourself */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <Sparkles size={16} /> 7. About Yourself
                  </h3>
                  <div className="grid gap-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Describe yourself
                      </label>
                      <textarea
                        rows={3}
                        value={formData.aboutYourself}
                        onChange={(e) => updateField('aboutYourself', e.target.value)}
                        placeholder="Personality, outlook on life, and background..."
                        className="form-field resize-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Your hobbies and interests
                      </label>
                      <input
                        type="text"
                        value={formData.hobbiesInterests}
                        onChange={(e) => updateField('hobbiesInterests', e.target.value)}
                        placeholder="e.g. Music, reading, travelling, volunteering..."
                        className="form-field"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Your spiritual values
                      </label>
                      <textarea
                        rows={2}
                        value={formData.spiritualValues}
                        onChange={(e) => updateField('spiritualValues', e.target.value)}
                        placeholder="What faith and spiritual life mean to you..."
                        className="form-field resize-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Your expectations about marriage
                      </label>
                      <textarea
                        rows={2}
                        value={formData.marriageExpectations}
                        onChange={(e) => updateField('marriageExpectations', e.target.value)}
                        placeholder="Your vision for a Christ-centered marriage..."
                        className="form-field resize-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                        Anything else you would like the church to know
                      </label>
                      <textarea
                        rows={2}
                        value={formData.additionalNotes}
                        onChange={(e) => updateField('additionalNotes', e.target.value)}
                        placeholder="Optional notes for the pastoral team..."
                        className="form-field resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 8. Documents & Declaration */}
                <div className="border-t border-[var(--color-border)] pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                    <ShieldCheck size={16} /> 8. Documents &amp; Declaration
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2 mb-6">
                    {/* Profile Photograph summary */}
                    <div className="rounded-2xl border border-[var(--color-border)] bg-white/60 p-4">
                      <span className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                        Profile Photograph
                      </span>
                      <p className="text-xs text-[var(--color-ink-muted)] mb-2">
                        {profilePhotoFile
                          ? `Selected: ${profilePhotoFile.name}`
                          : 'Upload in Section 1 or here (JPG, PNG, WebP)'}
                      </p>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)]">
                        <Upload size={13} />
                        {profilePhotoFile ? 'Change Photo' : 'Choose Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfilePhotoChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Baptism Certificate (Optional) */}
                    <div className="rounded-2xl border border-[var(--color-border)] bg-white/60 p-4">
                      <span className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                        Baptism Certificate (Optional)
                      </span>
                      <p className="text-xs text-[var(--color-ink-muted)] mb-2 truncate">
                        {baptismCertFile
                          ? `Selected: ${baptismCertFile.name}`
                          : 'Image or PDF up to 5 MB'}
                      </p>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)]">
                          <FileText size={13} />
                          {baptismCertFile ? 'Replace' : 'Upload File'}
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleDocumentChange(setBaptismCertFile)}
                            className="hidden"
                          />
                        </label>
                        {baptismCertFile && (
                          <button
                            type="button"
                            onClick={() => setBaptismCertFile(null)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Marriage Bio Data (Optional) */}
                    <div className="rounded-2xl border border-[var(--color-border)] bg-white/60 p-4">
                      <span className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                        Marriage Bio Data (Optional)
                      </span>
                      <p className="text-xs text-[var(--color-ink-muted)] mb-2 truncate">
                        {membershipProofFile
                          ? `Selected: ${membershipProofFile.name}`
                          : 'Image, Word, or PDF up to 5 MB'}
                      </p>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)]">
                          <FileText size={13} />
                          {membershipProofFile ? 'Replace' : 'Upload File'}
                          <input
                            type="file"
                            accept="image/*,.pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleDocumentChange(setMembershipProofFile, { allowWord: true })}
                            className="hidden"
                          />
                        </label>
                        {membershipProofFile && (
                          <button
                            type="button"
                            onClick={() => setMembershipProofFile(null)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Identity Verification (Optional) */}
                    <div className="rounded-2xl border border-[var(--color-border)] bg-white/60 p-4">
                      <span className="block text-xs font-semibold text-[var(--color-ink)] mb-1">
                        Identity Verification (Only if genuinely required)
                      </span>
                      <p className="text-xs text-[var(--color-ink-muted)] mb-2 truncate">
                        {identityFile
                          ? `Selected: ${identityFile.name}`
                          : 'Image or PDF up to 5 MB'}
                      </p>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)]">
                          <FileText size={13} />
                          {identityFile ? 'Replace' : 'Upload File'}
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={handleDocumentChange(setIdentityFile)}
                            className="hidden"
                          />
                        </label>
                        {identityFile && (
                          <button
                            type="button"
                            onClick={() => setIdentityFile(null)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Declaration Checkboxes */}
                  <div className="grid gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-warm)]/60 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
                      Declarations *
                    </p>
                    {declarationItems.map(({ key, label }) => (
                      <label
                        key={key}
                        className="flex cursor-pointer items-start gap-3 text-sm text-[var(--color-ink)]"
                      >
                        <input
                          type="checkbox"
                          required
                          checked={formData.declarations[key]}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              declarations: {
                                ...prev.declarations,
                                [key]: e.target.checked,
                              },
                            }))
                          }
                          className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--color-accent)]"
                        />
                        <span className="leading-6">{label}</span>
                      </label>
                    ))}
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
                      <Send size={18} /> Submit Matrimonial Registration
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
