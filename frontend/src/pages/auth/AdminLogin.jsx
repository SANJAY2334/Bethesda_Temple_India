import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  LockKeyhole,
  Mail,
  Mic2,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { SEO } from '@/components/common/SEO'

const studioHighlights = [
  { icon: Users, label: 'Volunteers & Ministry Teams' },
  { icon: Mic2, label: 'Sermons, Events & Livestream' },
  { icon: HeartHandshake, label: 'Prayer Requests & Giving' },
]

export default function AdminLogin() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const sessionExpired = searchParams.get('expired') === 'true'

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
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-[#f8f3dc] via-[#fbf7e8] to-[#eef2f5] px-4 py-10">
      <SEO
        title="Admin Login"
        path="/admin/login"
        description="Secure administrator login for Bethesda Temple."
      />

      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#4b83ad]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#18324a]/10 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-[32px] border border-white/80 bg-white/85 shadow-2xl shadow-[#18324a]/12 backdrop-blur-xl lg:grid-cols-[1.05fr_1fr]"
      >
        {/* Left Branded Panel */}
        <div className="relative hidden flex-col justify-between bg-[#18324a] p-10 text-white lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#4b83ad]/25 blur-2xl"
          />

          <div className="relative">
            <Link
              to="/"
              className="inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-2.5 backdrop-blur-sm transition hover:bg-white/15"
            >
              <img
                src="/Church icon.svg"
                alt="Bethesda Temple Logo"
                className="h-9 w-9 rounded-lg bg-white p-1 object-contain"
              />
              <div>
                <span className="font-display block text-base font-semibold leading-tight">
                  Bethesda Temple
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/70">
                  Church of Yeshua
                </span>
              </div>
            </Link>

            <p className="mt-10 text-xs font-semibold uppercase tracking-[0.24em] text-[#8bc0e8]">
              Administration Portal
            </p>
            <h2 className="font-display mt-3 text-4xl font-semibold leading-tight">
              Stewarding the ministry with clarity &amp; care.
            </h2>
            <p className="mt-4 text-sm leading-6 text-white/75">
              Sign in to review volunteer registrations, update sermons and events, and care for
              prayer requests across the church.
            </p>

            <ul className="mt-8 grid gap-3">
              {studioHighlights.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white/90"
                >
                  <Icon size={16} className="shrink-0 text-[#8bc0e8]" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#8bc0e8]" aria-hidden="true" />
              JWT &amp; CSRF Protected
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-[#8bc0e8]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Public site
            </Link>
          </div>
        </div>

        {/* Right Login Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-center p-8 sm:p-10 md:p-12"
          aria-labelledby="admin-login-heading"
        >
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#526679] hover:text-[#18324a]"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to website
            </Link>
            <img
              src="/Church icon.svg"
              alt="Bethesda Temple"
              className="h-9 w-9 object-contain"
            />
          </div>

          <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#18324a] text-white shadow-md shadow-[#18324a]/20">
            <LockKeyhole size={22} aria-hidden="true" />
          </div>

          <h1
            id="admin-login-heading"
            className="font-display text-3xl font-semibold text-[#18324a] sm:text-4xl"
          >
            Admin Studio
          </h1>
          <p className="mt-2 text-sm text-[#617284]">
            Sign in with your Bethesda Temple staff credentials.
          </p>

          {sessionExpired && !error && (
            <div
              className="mt-5 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800"
              role="status"
            >
              <AlertCircle size={15} className="shrink-0" />
              <span>Your session expired. Please sign in again.</span>
            </div>
          )}

          <div className="mt-7 grid gap-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#526679]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a9dae]"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@bethesdatemple.org"
                  className="w-full rounded-2xl border border-[#18324a]/12 bg-white py-3.5 pl-11 pr-4 text-sm text-[#18324a] shadow-sm outline-none transition placeholder:text-[#9cb0c0] focus:border-[#4b83ad] focus:ring-2 focus:ring-[#4b83ad]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#526679]"
              >
                Password
              </label>
              <div className="relative">
                <LockKeyhole
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a9dae]"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  className="w-full rounded-2xl border border-[#18324a]/12 bg-white py-3.5 pl-11 pr-11 text-sm text-[#18324a] shadow-sm outline-none transition placeholder:text-[#9cb0c0] focus:border-[#4b83ad] focus:ring-2 focus:ring-[#4b83ad]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#617284] transition hover:bg-[#18324a]/5 hover:text-[#18324a]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          {error ? (
            <div
              className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#18324a] px-6 py-3.5 font-semibold text-white shadow-lg shadow-[#18324a]/20 transition hover:bg-[#112335] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Signing in...
              </>
            ) : (
              <>
                Sign in to Studio <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </main>
  )
}
