import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { quotes } from '@/utils/content'
import { useApi } from '@/hooks/useApi'
import { contentService } from '@/services/contentService'

export function QuoteCarousel() {
  const { data: testimonials } = useApi(contentService.testimonials)

  const items = useMemo(() => {
    if (testimonials && testimonials.length > 0) {
      return testimonials.map((t) => ({
        id: t._id || t.id,
        text: t.content || t.quote,
        author: t.name || t.author,
        role: t.role || '',
        label: 'Community Voice & Testimony',
      }))
    }
    return quotes.map((q, i) => ({
      id: `quote-${i}`,
      text: q,
      author: '',
      role: '',
      label: 'Scripture for the week',
    }))
  }, [testimonials])

  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const intervalRef = useRef(null)

  const advance = useCallback(() => {
    setIndex((v) => (v + 1) % items.length)
  }, [items.length])

  useEffect(() => {
    if (paused) return undefined
    intervalRef.current = window.setInterval(advance, 6000)
    return () => window.clearInterval(intervalRef.current)
  }, [paused, advance])

  const activeIndex = index >= items.length ? 0 : index
  const current = items[activeIndex] || items[0]

  return (
    <section
      className="container-soft py-14"
      aria-roledescription="carousel"
      aria-label="Scripture and Testimonies"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="rounded-2xl bg-[var(--color-ink)] px-8 py-12 text-center text-white md:px-16 md:py-16">
        <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-[var(--color-accent-light)]">
          {current?.label || 'Scripture for the week'}
        </p>
        {/* aria-live announces changes to screen readers */}
        <div aria-live="polite" aria-atomic="true" className="min-h-[6rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current?.id || index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              <blockquote className="font-display mx-auto max-w-3xl text-3xl font-semibold leading-snug md:text-4xl">
                &ldquo;{current?.text}&rdquo;
              </blockquote>
              {current?.author && (
                <p className="mt-4 text-sm font-medium text-[var(--color-accent-light)]">
                  — {current.author}
                  {current.role ? ` · ${current.role}` : ''}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation dots — manual control (WCAG 2.2.2) */}
        <div className="mt-8 flex justify-center gap-3" role="tablist" aria-label="Quote navigation">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Item ${i + 1}`}
              onClick={() => {
                setIndex(i)
                setPaused(true)
              }}
              className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2 ${
                i === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
