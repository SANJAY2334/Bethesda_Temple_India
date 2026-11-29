import { useState } from 'react'
import {
  Users,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  Loader2,
  X,
  Search,
} from 'lucide-react'
import { contentService } from '@/services/contentService'
import { useApi } from '@/hooks/useApi'

export default function ManageVolunteers() {
  const { data: volunteers, loading, refetch } = useApi(contentService.adminVolunteers)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedApp, setSelectedApp] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const items = Array.isArray(volunteers) ? volunteers : []

  const filtered = items.filter((app) => {
    const matchesFilter = filter === 'All' || app.status === filter
    const matchesSearch =
      !search ||
      app.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      app.email?.toLowerCase().includes(search.toLowerCase()) ||
      app.phone?.toLowerCase().includes(search.toLowerCase()) ||
      (Array.isArray(app.ministries) &&
        app.ministries.some((m) => m.toLowerCase().includes(search.toLowerCase())))
    return matchesFilter && matchesSearch
  })

  const handleUpdateStatus = async (id, status) => {
    try {
      setActionLoading(true)
      await contentService.updateVolunteerStatus(id, status)
      await refetch()
      if (selectedApp?._id === id) {
        setSelectedApp((prev) => (prev ? { ...prev, status } : null))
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
      await contentService.deleteVolunteer(id)
      setDeleteTarget(null)
      if (selectedApp?._id === id) setSelectedApp(null)
      await refetch()
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete application')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#4b83ad]">
            Ministry Service
          </p>
          <h1 className="font-display mt-1 text-4xl font-semibold text-[#18324a]">
            Manage Volunteers
          </h1>
          <p className="mt-2 text-[#617284]">
            Review, approve, and organize servant applications across church ministries.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 rounded-2xl p-4">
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

        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a9dae]" />
          <input
            type="text"
            placeholder="Search applicants, ministries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-white/80 bg-white/70 pl-10 pr-4 py-2 text-sm outline-none focus:border-[#4b83ad]"
          />
        </div>
      </div>

      {/* Applications Table / Cards */}
      <div className="glass-panel mt-6 rounded-[28px] p-6 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#4b83ad]">
            <Loader2 size={32} className="animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-[#617284]">
            <Users size={36} className="mx-auto text-[#8a9dae] mb-3" />
            <p className="font-semibold">No volunteer applications found.</p>
            <p className="text-sm mt-1">Applications submitted by visitors will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#18324a]/10 text-xs uppercase tracking-wider text-[#617284]">
                  <th className="pb-3 px-3">Applicant</th>
                  <th className="pb-3 px-3">Contact</th>
                  <th className="pb-3 px-3">Ministry Areas</th>
                  <th className="pb-3 px-3">Availability</th>
                  <th className="pb-3 px-3">Status</th>
                  <th className="pb-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#18324a]/5">
                {filtered.map((app) => (
                  <tr key={app._id} className="hover:bg-white/40 transition">
                    <td className="py-4 px-3 font-semibold text-[#18324a]">
                      <div className="flex items-center gap-3">
                        {app.photoUrl ? (
                          <img
                            src={app.photoUrl}
                            alt={app.fullName}
                            className="h-9 w-9 shrink-0 rounded-full object-cover border border-[#18324a]/10"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#18324a]/10 text-xs font-bold text-[#18324a]">
                            {app.fullName?.[0]?.toUpperCase() || 'V'}
                          </div>
                        )}
                        <div>
                          {app.fullName}
                          <span className="block text-xs font-normal text-[#8a9dae]">
                            {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-3 text-[#526679]">
                      <div className="text-xs">{app.email}</div>
                      <div className="text-xs text-[#8a9dae]">{app.phone}</div>
                    </td>
                    <td className="py-4 px-3">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {Array.isArray(app.ministries) && app.ministries.length > 0 ? (
                          app.ministries.map((m) => (
                            <span
                              key={m}
                              className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-[#18324a] border border-[#18324a]/10"
                            >
                              {m}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-[#8a9dae]">—</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-3 text-xs text-[#526679]">
                      <div>{app.availability || 'Weekends'}</div>
                      <div className="text-[#8a9dae]">{app.preferredService || 'Morning'}</div>
                    </td>
                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                          app.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {app.status || 'Pending'}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="rounded-lg p-2 text-[#4b83ad] hover:bg-[#4b83ad]/10 transition"
                          title="View Application Details"
                        >
                          <Eye size={16} />
                        </button>

                        {app.status !== 'Approved' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(app._id, 'Approved')}
                            className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 transition"
                            title="Approve Volunteer"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        {app.status !== 'Rejected' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(app._id, 'Rejected')}
                            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50 transition"
                            title="Reject Application"
                          >
                            <XCircle size={16} />
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => setDeleteTarget(app)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition"
                          title="Delete Application"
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

      {/* Application Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] p-8 shadow-2xl bg-[#faf8f3]">
            <div className="flex items-center justify-between border-b border-[#18324a]/10 pb-4">
              <div className="flex items-center gap-3">
                {selectedApp.photoUrl && (
                  <img
                    src={selectedApp.photoUrl}
                    alt={selectedApp.fullName}
                    className="h-14 w-14 rounded-full object-cover border border-[#18324a]/15"
                  />
                )}
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#18324a]">
                    {selectedApp.fullName}
                  </h2>
                  <p className="text-xs text-[#617284]">
                    Applied on {selectedApp.createdAt ? new Date(selectedApp.createdAt).toLocaleString() : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-full p-2 hover:bg-black/5"
              >
                <X size={20} className="text-[#617284]" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-white/60 p-4 rounded-xl">
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Email</span>
                  <span className="text-[#18324a] font-medium">{selectedApp.email}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Mobile Number</span>
                  <span className="text-[#18324a] font-medium">{selectedApp.phone}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">WhatsApp Number</span>
                  <span className="text-[#18324a]">{selectedApp.whatsappNumber || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Date of Birth</span>
                  <span className="text-[#18324a]">
                    {selectedApp.dob ? new Date(selectedApp.dob).toLocaleDateString() : 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Gender</span>
                  <span className="text-[#18324a]">{selectedApp.gender || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Status</span>
                  <span className="font-semibold text-[#18324a]">{selectedApp.status}</span>
                </div>
                {selectedApp.address && (
                  <div className="col-span-2">
                    <span className="text-xs font-semibold text-[#8a9dae] block">Residential Address</span>
                    <span className="text-[#18324a]">{selectedApp.address}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 bg-white/60 p-4 rounded-xl">
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">New Member</span>
                  <span className="text-[#18324a]">{selectedApp.isNewMember ? 'Yes' : 'No'}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Baptised</span>
                  <span className="text-[#18324a]">{selectedApp.baptized ? 'Yes' : 'No'}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Previous Church</span>
                  <span className="text-[#18324a]">{selectedApp.previousChurchName || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block">Pastor Name</span>
                  <span className="text-[#18324a]">{selectedApp.pastorName || 'Not provided'}</span>
                </div>
              </div>

              {selectedApp.ministries?.length > 0 && (
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block mb-1">
                    Selected Ministries
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.ministries.map((m) => (
                      <span
                        key={m}
                        className="rounded-lg bg-[#18324a] text-white px-3 py-1 text-xs font-medium"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedApp.educationProfession && (
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block mb-1">
                    Education / Profession
                  </span>
                  <p className="rounded-xl bg-white/70 p-3 text-[#18324a]">
                    {selectedApp.educationProfession}
                  </p>
                </div>
              )}

              {selectedApp.skills && (
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block mb-1">
                    Skills & Talents
                  </span>
                  <p className="rounded-xl bg-white/70 p-3 text-[#18324a]">
                    {selectedApp.skills}
                  </p>
                </div>
              )}

              {selectedApp.experience && (
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block mb-1">
                    Previous Volunteer Experience
                  </span>
                  <p className="rounded-xl bg-white/70 p-3 text-[#18324a]">
                    {selectedApp.experience}
                  </p>
                </div>
              )}

              {(selectedApp.emergencyContact?.name || selectedApp.emergencyContact?.phone) && (
                <div className="grid grid-cols-2 gap-4 bg-white/60 p-4 rounded-xl">
                  <div>
                    <span className="text-xs font-semibold text-[#8a9dae] block">
                      Emergency Contact Person
                    </span>
                    <span className="text-[#18324a]">
                      {selectedApp.emergencyContact?.name || 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#8a9dae] block">
                      Emergency Contact Number
                    </span>
                    <span className="text-[#18324a]">
                      {selectedApp.emergencyContact?.phone || 'Not provided'}
                    </span>
                  </div>
                </div>
              )}

              {selectedApp.testimony && (
                <div>
                  <span className="text-xs font-semibold text-[#8a9dae] block mb-1">
                    Desire to Serve / Notes
                  </span>
                  <p className="rounded-xl bg-white/70 p-3 text-[#18324a]">
                    {selectedApp.testimony}
                  </p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-[#18324a]/10 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedApp._id, 'Approved')}
                    className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    Approve Application
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedApp._id, 'Rejected')}
                    className="rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 transition"
                  >
                    Reject Application
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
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
          <div className="glass-panel w-full max-w-sm rounded-[28px] p-8 text-center shadow-2xl bg-[#faf8f3]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={24} />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#18324a]">
              Delete Application?
            </h2>
            <p className="mt-2 text-sm text-[#617284]">
              Application for "{deleteTarget.fullName}" will be permanently removed.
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
