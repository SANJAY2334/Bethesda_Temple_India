import { useState } from 'react'
import { Radio, Loader2, CheckCircle2 } from 'lucide-react'
import { contentService } from '@/services/contentService'
import { useApi } from '@/hooks/useApi'

function StreamForm({ streamData, onSaved }) {
  const [form, setForm] = useState(() => ({
    title: streamData?.title || '',
    description: streamData?.description || '',
    youtubeUrl: streamData?.youtubeUrl || '',
    isLive: streamData?.isLive || false,
    scheduledAt: streamData?.scheduledAt ? streamData.scheduledAt.slice(0, 16) : '',
  }))

  const [loading, setLoading] = useState(false)
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSavedSuccess(false)

    try {
      setLoading(true)

      await contentService.saveLivestream({
        title: form.title,
        description: form.description,
        youtubeUrl: form.youtubeUrl,
        isLive: form.isLive,
        scheduledAt: form.scheduledAt || null,
      })

      setSavedSuccess(true)
      setTimeout(() => setSavedSuccess(false), 4000)
      if (onSaved) onSaved()
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message || err?.message || 'Failed to save livestream.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <div>
        <label className="block text-sm font-semibold text-[#526679] mb-1.5">
          Stream Title *
        </label>
        <input
          type="text"
          name="title"
          required
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Sunday Morning Praise & Worship Service"
          className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3.5 outline-none focus:border-[#4b83ad]"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#526679] mb-1.5">
          YouTube URL *
        </label>
        <input
          type="url"
          name="youtubeUrl"
          required
          value={form.youtubeUrl}
          onChange={handleChange}
          placeholder="https://www.youtube.com/watch?v=... or https://youtube.com/live/..."
          className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3.5 outline-none focus:border-[#4b83ad]"
        />
        <p className="mt-1.5 text-xs text-[#8a9dae]">
          Supports standard video URLs, youtu.be short links, and YouTube Live streams.
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-white/50 p-4 border border-white/80">
        <input
          type="checkbox"
          id="isLiveCheckbox"
          name="isLive"
          checked={form.isLive}
          onChange={handleChange}
          className="h-5 w-5 rounded accent-[#18324a] cursor-pointer"
        />
        <label htmlFor="isLiveCheckbox" className="text-sm font-semibold text-[#18324a] cursor-pointer">
          Broadcast is currently Live (displays video player on public site)
        </label>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#526679] mb-1.5">
          Scheduled Next Service Date & Time
        </label>
        <input
          type="datetime-local"
          name="scheduledAt"
          value={form.scheduledAt}
          onChange={handleChange}
          className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3.5 outline-none focus:border-[#4b83ad]"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#526679] mb-1.5">
          Description / Sermon Notes
        </label>
        <textarea
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Add service notes, scripture reading, or speaker details..."
          className="w-full rounded-2xl border border-white/70 bg-white/70 px-4 py-3.5 outline-none focus:border-[#4b83ad] resize-none"
        />
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 size={18} className="text-emerald-600" /> Livestream broadcast details updated successfully!
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#18324a] px-8 py-4 font-semibold text-white transition hover:bg-[#112335] disabled:opacity-60"
      >
        {loading && <Loader2 size={18} className="animate-spin" />}
        {loading ? 'Saving broadcast...' : 'Save Livestream'}
      </button>
    </form>
  )
}

export default function ManageLivestream() {
  const { data: streamData, loading: fetching, refetch } = useApi(contentService.livestream)

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#18324a] text-white">
          <Radio size={22} />
        </div>
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#18324a]">
            Manage Livestream
          </h1>
          <p className="mt-1 text-sm text-[#617284]">
            Update the active church broadcast, scheduled time, and YouTube stream link.
          </p>
        </div>
      </div>

      <div className="glass-panel mt-8 rounded-[28px] p-8 shadow-sm">
        {fetching ? (
          <div className="flex items-center justify-center py-12 text-[#4b83ad]">
            <Loader2 size={32} className="animate-spin" />
          </div>
        ) : (
          <StreamForm
            key={streamData?._id || 'new'}
            streamData={streamData}
            onSaved={refetch}
          />
        )}
      </div>
    </div>
  )
}
