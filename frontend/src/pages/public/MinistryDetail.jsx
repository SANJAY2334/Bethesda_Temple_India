import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, MapPin, ShieldCheck, X } from 'lucide-react'
import { CTA } from '@/components/ui/CTA'
import { PageTransition } from '@/components/common/PageTransition'
import { SectionHero } from '@/components/ui/SectionHero'
import { SEO } from '@/components/common/SEO'
import { RevealPage } from '@/components/ui/shared'
import { ministries } from '@/utils/content'

export default function MinistryDetail() {
  const { slug } = useParams()
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const ministry = ministries.find((item) => item.slug === slug)

  useEffect(() => {
    if (!selectedPhoto) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedPhoto(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedPhoto])

  if (!ministry) {
    return <Navigate to="/404" replace />
  }

  const Icon = ministry.icon
  const otherMinistries = ministries.filter((item) => item.slug !== ministry.slug)

  return (
    <PageTransition>
      <SEO
        title={ministry.title}
        path={ministry.to}
        description={ministry.summary}
      />
      <RevealPage>
        <SectionHero
          eyebrow={ministry.eyebrow}
          title={ministry.title}
          copy={ministry.summary}
          image={ministry.image}
        />

        <section className="container-soft py-12 md:py-16" aria-labelledby="ministry-overview-heading">
          <div className="mb-8">
            <Link
              to="/ministries"
              className="btn-ghost inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to all ministries
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.9fr] lg:items-start">
            <div>
              <h2
                id="ministry-overview-heading"
                className="font-display text-3xl font-semibold text-[var(--color-ink)] md:text-4xl"
              >
                About this ministry
              </h2>
              <p className="mt-4 text-lg leading-8 text-[var(--color-ink-muted)]">
                {ministry.description}
              </p>

              <h3 className="font-display mt-10 text-2xl font-semibold text-[var(--color-ink)]">
                What to expect
              </h3>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {ministry.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="card flex items-start gap-3 p-5"
                  >
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-accent-pale)] text-[var(--color-accent)]">
                      <Check size={14} aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-6 text-[var(--color-ink-muted)]">
                      {highlight}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-warm)] p-5">
                <ShieldCheck
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--color-accent)]"
                />
                <p className="text-sm leading-6 text-[var(--color-ink-muted)]">
                  Volunteer teams are trained, background-checked where appropriate, and supported
                  with clear pastoral oversight.
                </p>
              </div>
            </div>

            <aside className="card p-6 md:p-8" aria-label="Ministry details">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-accent-pale)] text-[var(--color-accent)]">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                    Ministry Details
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                    {ministry.title}
                  </h3>
                </div>
              </div>

              <dl className="mt-6 space-y-5 border-t border-[var(--color-border)] pt-6">
                <div className="flex items-start gap-3">
                  <MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--color-accent)]" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">
                      Location
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-ink)]">
                      {ministry.location}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-8 flex flex-col gap-3">
                <Link to="/volunteer" className="btn-primary w-full justify-center">
                  Join or Serve in This Ministry
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/contact" className="btn-outline w-full justify-center">
                  Ask a Question
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {ministry.gallery?.length > 0 && (
          <section
            className="container-soft border-t border-[var(--color-border)] py-14"
            aria-labelledby="ministry-gallery-heading"
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
              Gallery
            </p>
            <h2
              id="ministry-gallery-heading"
              className="font-display mt-2 text-3xl font-semibold text-[var(--color-ink)]"
            >
              Moments from {ministry.title}
            </h2>
            <ul
              className={`mt-6 grid gap-6 ${
                ministry.gallery.length === 2 || ministry.gallery.length === 4
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-3'
              }`}
            >
              {ministry.gallery.map((photo) => (
                <li key={photo.src} className="card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    aria-label={`Expand image: ${photo.alt}`}
                    className="group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[var(--color-surface-warm)]">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                      />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          className="container-soft border-t border-[var(--color-border)] py-14"
          aria-labelledby="other-ministries-heading"
        >
          <h2
            id="other-ministries-heading"
            className="font-display text-3xl font-semibold text-[var(--color-ink)]"
          >
            Explore Other Ministries
          </h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {otherMinistries.map((other) => {
              const OtherIcon = other.icon
              return (
                <li key={other.slug}>
                  <Link
                    to={other.to}
                    className="card group flex h-full flex-col justify-between p-6 transition hover:border-[var(--color-accent)]"
                  >
                    <div>
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-accent-pale)] text-[var(--color-accent)]">
                        <OtherIcon size={18} aria-hidden="true" />
                      </span>
                      <h3 className="font-display mt-4 text-xl font-semibold text-[var(--color-ink)]">
                        {other.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--color-ink-muted)]">
                        {other.summary}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] group-hover:underline">
                      View Ministry
                      <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <CTA
          eyebrow="Get involved"
          title="Serve with our ministry team."
          copy="Whether you are new to Bethesda Temple or ready to step into service, we would love to connect with you."
          action="Volunteers"
          to="/volunteer"
        />
      </RevealPage>

      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.alt}
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] max-w-5xl flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close expanded image"
              className="absolute -top-3 -right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--color-ink)] shadow-lg transition hover:bg-[var(--color-surface-warm)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X size={20} aria-hidden="true" />
            </button>
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {selectedPhoto.alt && (
              <p className="mt-3 text-center text-sm text-white/90">
                {selectedPhoto.alt}
              </p>
            )}
          </div>
        </div>
      )}
    </PageTransition>
  )
}
