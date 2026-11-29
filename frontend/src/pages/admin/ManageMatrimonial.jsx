import { useState } from 'react'
import {
  Heart,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  Loader2,
  X,
  Search,
  ExternalLink,
} from 'lucide-react'
import { contentService } from '@/services/contentService'
import { useApi } from '@/hooks/useApi'

function DetailRow({ label, value }) {
  if (value === undefined || value === null || value === '') return null
  return (
    <div>
      <span className="block text-xs font-semibold text-[#8a9dae]">{label}</span>
      <span className="text-[#18324a] font-medium">{String(value)}</span>
    </div>
  )
}

export default function ManageMatrimonial() {
  const { data: profiles, loading, refetch } = useApi(contentService.adminMatrimonial)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedProfile, setSelectedProfile] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const items = Array.isArray(profiles) ? profiles : []

  const filtered = items.filter((profile) => {
    const matchesFilter = filter === 'All' || profile.status === filter
    const q = search.toLowerCase()
    const matchesSearch =
      !search ||
      profile.fullName?.toLowerCase().includes(q) ||
      profile.email?.toLowerCase().includes(q) ||
      profile.mobileNumber?.toLowerCase().includes(q) ||
      profile.currentLocation?.toLowerCase().includes(q) ||
      profile.denomination?.toLowerCase().includes(q) ||
      profile.occupation?.toLowerCase().includes(q)
    return matchesFilter && matchesSearch
  })

  const handleUpdateStatus = async (id, status) => {
    try {
      setActionLoading(true)
      await contentService.updateMatrimonialStatus(id, status)
      await refetch()
      if (selectedProfile?._id === id) {
        setSelectedProfile((prev) => (prev ? { ...prev, status } : null))
      }
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update status')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      setActionLoading(true)
      await contentService.deleteMatrimonial(id)
      setDeleteTarget(null)
      if (selectedProfile?._id === id) setSelectedProfile(null)
      await refetch()
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete profile')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#4b83ad]">
          Fellowship &amp; Care
        </p>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#18324a]">
          Manage Matrimonial Profiles
        </h1>
        <p className="mt-2 text-[#617284]">
          Review, verify, and approve matrimonial registrations privately.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="glass-panel mt-8 flex flex-col items-stretch justify-between gap-4 rounded-2xl p-4 md:flex-row md:items-center">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                filter === status
                  ? 'bg-[#18324a] text-white shadow-sm'
                  : 'bg-white/70 text-[#526679] hover:bg-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative max-w-sm flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a9dae]" />
          <input
            type="text"
            placeholder="Search name, location, denomination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-white/80 bg-white/70 py-2 pl-10 pr-4 text-sm outline-none focus:border-[#4b83ad]"
          />
        </div>
      </div>

      {/* Profiles Table */}
      <div className="glass-panel mt-6 overflow-hidden rounded-[28px] p-6 shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#4b83ad]">
            <Loader2 size={32} className="animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-[#617284]">
            <Heart size={36} className="mx-auto mb-3 text-[#8a9dae]" />
            <p className="font-semibold">No matrimonial profiles found.</p>
            <p className="mt-1 text-sm">Registered profiles will appear here for review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#18324a]/10 text-xs uppercase tracking-wider text-[#617284]">
                  <th className="px-3 pb-3">Candidate</th>
                  <th className="px-3 pb-3">Details</th>
                  <th className="px-3 pb-3">Faith &amp; Location</th>
                  <th className="px-3 pb-3">Status</th>
                  <th className="px-3 pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#18324a]/5">
                {filtered.map((profile) => (
                  <tr key={profile._id} className="transition hover:bg-white/40">
                    <td className="px-3 py-4 font-semibold text-[#18324a]">
                      <div className="flex items-center gap-3">
                        {profile.profilePhotoUrl ? (
                          <img
                            src={profile.profilePhotoUrl}
                            alt={profile.fullName}
                            className="h-10 w-10 shrink-0 rounded-full border border-[#18324a]/10 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#18324a]/10 text-xs font-bold text-[#18324a]">
                            {profile.fullName?.[0]?.toUpperCase() || 'M'}
                          </div>
                        )}
                        <div>
                          {profile.fullName}
                          <span className="block text-xs font-normal text-[#8a9dae]">
                            {profile.gender || '—'}
                            {profile.age ? ` · ${profile.age} yrs` : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-[#526679]">
                      <div className="text-xs font-medium">{profile.occupation || '—'}</div>
                      <div className="text-xs text-[#8a9dae]">{profile.mobileNumber}</div>
                    </td>
                    <td className="px-3 py-4 text-[#526679]">
                      <div className="text-xs font-medium">{profile.denomination || '—'}</div>
                      <div className="text-xs text-[#8a9dae]">
                        {profile.currentLocation || '—'}
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                          profile.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : profile.status === 'Rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {profile.status}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProfile(profile)}
                          className="rounded-lg p-2 text-[#4b83ad] transition hover:bg-[#4b83ad]/10"
                          title="View Profile"
                        >
                          <Eye size={16} />
                        </button>
                        {profile.status !== 'Approved' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(profile._id, 'Approved')}
                            className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50"
                            title="Approve"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        {profile.status !== 'Rejected' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(profile._id, 'Rejected')}
                            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
                            title="Reject"
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => setDeleteTarget(profile)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                          title="Delete Profile"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Profile Detail Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="glass-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-[#faf8f3] p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#18324a]/10 pb-4">
              <div className="flex items-center gap-3">
                {selectedProfile.profilePhotoUrl && (
                  <img
                    src={selectedProfile.profilePhotoUrl}
                    alt={selectedProfile.fullName}
                    className="h-14 w-14 rounded-full border border-[#18324a]/15 object-cover"
                  />
                )}
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#18324a]">
                    {selectedProfile.fullName}
                  </h2>
                  <p className="text-xs text-[#617284]">
                    Registered on{' '}
                    {selectedProfile.createdAt
                      ? new Date(selectedProfile.createdAt).toLocaleString()
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                className="rounded-full p-2 hover:bg-black/5"
              >
                <X size={20} className="text-[#617284]" />
              </button>
            </div>

            <div className="mt-6 grid gap-5 text-sm">
              {/* 1. Personal */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/60 p-4 sm:grid-cols-3">
                <DetailRow label="Gender" value={selectedProfile.gender} />
                <DetailRow
                  label="Date of Birth"
                  value={
                    selectedProfile.dob
                      ? new Date(selectedProfile.dob).toLocaleDateString()
                      : undefined
                  }
                />
                <DetailRow label="Age" value={selectedProfile.age ? `${selectedProfile.age} yrs` : undefined} />
                <DetailRow label="Marital Status" value={selectedProfile.maritalStatus} />
                <DetailRow label="Height" value={selectedProfile.height} />
                <DetailRow label="Blood Group" value={selectedProfile.bloodGroup} />
                <DetailRow label="Current Location" value={selectedProfile.currentLocation} />
                <DetailRow label="Native Place" value={selectedProfile.nativePlace} />
                <DetailRow label="Status" value={selectedProfile.status} />
              </div>

              {/* 2. Contact */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/60 p-4">
                <DetailRow label="Mobile Number" value={selectedProfile.mobileNumber} />
                <DetailRow label="WhatsApp Number" value={selectedProfile.whatsappNumber} />
                <DetailRow label="Email" value={selectedProfile.email} />
                <DetailRow
                  label="Preferred Contact"
                  value={
                    selectedProfile.preferredContactPerson
                      ? `${selectedProfile.preferredContactPerson}${
                          selectedProfile.contactPersonMobile
                            ? ` (${selectedProfile.contactPersonMobile})`
                            : ''
                        }`
                      : undefined
                  }
                />
                <div className="col-span-2">
                  <DetailRow label="Residential Address" value={selectedProfile.residentialAddress} />
                </div>
              </div>

              {/* 3. Education & Career */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/60 p-4">
                <DetailRow label="Qualification" value={selectedProfile.highestQualification} />
                <DetailRow label="College / University" value={selectedProfile.collegeUniversity} />
                <DetailRow label="Occupation" value={selectedProfile.occupation} />
                <DetailRow label="Company / Org" value={selectedProfile.companyOrganization} />
                <DetailRow label="Annual Income" value={selectedProfile.annualIncome} />
                <DetailRow label="Work Location" value={selectedProfile.workLocation} />
              </div>

              {/* 4. Faith & Church */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/60 p-4">
                <DetailRow label="Denomination" value={selectedProfile.denomination} />
                <DetailRow label="Church Name" value={selectedProfile.churchName} />
                <DetailRow label="Church Location" value={selectedProfile.churchLocation} />
                <DetailRow label="Pastor Name" value={selectedProfile.pastorName} />
                <DetailRow label="Baptism Status" value={selectedProfile.baptismStatus} />
                <DetailRow
                  label="Baptism Date"
                  value={
                    selectedProfile.baptismDate
                      ? new Date(selectedProfile.baptismDate).toLocaleDateString()
                      : undefined
                  }
                />
                <DetailRow label="Membership Duration" value={selectedProfile.membershipDuration} />
                <div className="col-span-2">
                  <DetailRow label="Spiritual Background" value={selectedProfile.spiritualBackground} />
                </div>
              </div>

              {/* 5. Family */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/60 p-4">
                <DetailRow label="Father's Name" value={selectedProfile.fatherName} />
                <DetailRow label="Father's Occupation" value={selectedProfile.fatherOccupation} />
                <DetailRow label="Mother's Name" value={selectedProfile.motherName} />
                <DetailRow label="Mother's Occupation" value={selectedProfile.motherOccupation} />
                <DetailRow label="Siblings" value={selectedProfile.siblingsCount} />
                <DetailRow label="Brothers / Sisters" value={`${selectedProfile.brothersCount ?? 0} / ${selectedProfile.sistersCount ?? 0}`} />
                <DetailRow label="Family Native Place" value={selectedProfile.familyNativePlace} />
                <DetailRow label="Family Church" value={selectedProfile.familyChurchDenomination} />
                <div className="col-span-2">
                  <DetailRow label="Family Description" value={selectedProfile.familyBackgroundDescription} />
                </div>
              </div>

              {/* 6. Partner Preferences */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/60 p-4">
                <DetailRow label="Preferred Age" value={selectedProfile.preferredAgeRange} />
                <DetailRow label="Preferred Height" value={selectedProfile.preferredHeight} />
                <DetailRow label="Preferred Education" value={selectedProfile.preferredEducation} />
                <DetailRow label="Preferred Occupation" value={selectedProfile.preferredOccupation} />
                <DetailRow label="Preferred Location" value={selectedProfile.preferredLocation} />
                <DetailRow label="Preferred Denomination" value={selectedProfile.preferredDenomination} />
                <DetailRow label="Preferred Marital Status" value={selectedProfile.preferredMaritalStatus} />
                <div className="col-span-2">
                  <DetailRow label="Other Expectations" value={selectedProfile.otherExpectations} />
                </div>
              </div>

              {/* 7. About */}
              <div className="grid gap-3 rounded-xl bg-white/60 p-4">
                <DetailRow label="About Yourself" value={selectedProfile.aboutYourself} />
                <DetailRow label="Hobbies & Interests" value={selectedProfile.hobbiesInterests} />
                <DetailRow label="Spiritual Values" value={selectedProfile.spiritualValues} />
                <DetailRow label="Marriage Expectations" value={selectedProfile.marriageExpectations} />
                <DetailRow label="Additional Notes" value={selectedProfile.additionalNotes} />
              </div>

              {/* 8. Documents */}
              {(selectedProfile.baptismCertificateUrl ||
                selectedProfile.membershipProofUrl ||
                selectedProfile.identityVerificationUrl) && (
                <div className="flex flex-wrap gap-3 rounded-xl bg-white/60 p-4">
                  {selectedProfile.baptismCertificateUrl && (
                    <a
                      href={selectedProfile.baptismCertificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#18324a]/15 bg-white px-4 py-2 text-xs font-semibold text-[#18324a] hover:border-[#4b83ad]"
                    >
                      Baptism Certificate <ExternalLink size={12} />
                    </a>
                  )}
                  {selectedProfile.membershipProofUrl && (
                    <a
                      href={selectedProfile.membershipProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#18324a]/15 bg-white px-4 py-2 text-xs font-semibold text-[#18324a] hover:border-[#4b83ad]"
                    >
                      Marriage Bio Data <ExternalLink size={12} />
                    </a>
                  )}
                  {selectedProfile.identityVerificationUrl && (
                    <a
                      href={selectedProfile.identityVerificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#18324a]/15 bg-white px-4 py-2 text-xs font-semibold text-[#18324a] hover:border-[#4b83ad]"
                    >
                      Identity Verification <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}

              <div className="mt-2 flex items-center justify-between border-t border-[#18324a]/10 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(selectedProfile._id, 'Approved')}
                    className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Approve Profile
                  </button>
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleUpdateStatus(selectedProfile._id, 'Rejected')}
                    className="rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
                  >
                    Reject Profile
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProfile(null)}
                  className="rounded-full border border-[#18324a]/20 px-4 py-2 text-xs font-semibold text-[#617284] hover:bg-black/5"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-sm rounded-[28px] bg-[#faf8f3] p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={24} />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#18324a]">Delete Profile?</h2>
            <p className="mt-2 text-sm text-[#617284]">
              Profile for &ldquo;{deleteTarget.fullName}&rdquo; will be permanently removed.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-[#18324a]/20 px-5 py-2 text-xs font-semibold text-[#617284]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleDelete(deleteTarget._id)}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                {actionLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
