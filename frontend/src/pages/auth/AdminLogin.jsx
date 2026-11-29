import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LockKeyhole, Loader2, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { SEO } from '@/components/common/SEO'

export default function AdminLogin() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      await login({ email: form.get('email'), password: form.get('password') })
      navigate(location.state?.from?.pathname || '/admin', { replace: true })
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to sign in with those credentials.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <SEO
        title="Admin Login"
        path="/admin/login"
        description="Secure administrator login for Bethesda Temple."
      />
      <form
        onSubmit={handleSubmit}
        className="glass-panel w-full max-w-md rounded-[30px] p-8 shadow-xl"
        aria-labelledby="admin-login-heading"
      >
        <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-[#18324a] text-white">
          <LockKeyhole size={24} aria-hidden="true" />
        </div>
        <h1
          id="admin-login-heading"
          className="font-display text-4xl font-semibold text-[#18324a]"
        >
          Admin Studio
        </h1>
        <p className="mt-2 text-sm text-[#617284]">
          Protected administration portal for Bethesda Temple church staff.
        </p>

        <div className="mt-8 grid gap-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#526679] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@bethesdatemple.org"
              className="w-full rounded-2xl border border-white/80 bg-white/80 px-4 py-3.5 text-sm text-[#18324a] outline-none transition focus:border-[#4b83ad] focus:ring-2 focus:ring-[#4b83ad]/20"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#526679] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="w-full rounded-2xl border border-white/80 bg-white/80 px-4 py-3.5 text-sm text-[#18324a] outline-none transition focus:border-[#4b83ad] focus:ring-2 focus:ring-[#4b83ad]/20"
            />
          </div>
        </div>

        {error ? (
          <div
            className="mt-4 flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#18324a] px-6 py-4 font-semibold text-white transition hover:bg-[#112335] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" /> Signing in...
            </>
          ) : (
            'Sign in to Studio'
          )}
        </button>
      </form>
    </main>
  )
}
