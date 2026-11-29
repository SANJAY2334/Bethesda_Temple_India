import { Radio, CalendarDays } from 'lucide-react'
import { PageTransition } from '@/components/common/PageTransition'
import { SectionHero } from '@/components/ui/SectionHero'
import { SEO } from '@/components/common/SEO'
import { images } from '@/utils/images'
import { contentService } from '@/services/contentService'
import { useApi } from '@/hooks/useApi'

export default function Livestream() {
  const { data: stream, loading } = useApi(contentService.livestream)

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return ''
    try {
      const parsed = new URL(url)
      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.replace(/^\//, '').split('/')[0]
        return id ? `https://www.youtube.com/embed/${id}` : ''
      }
      if (parsed.hostname.includes('youtube.com')) {
        if (parsed.searchParams.has('v')) {
          return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`
        }
        const liveOrEmbedMatch = parsed.pathname.match(/\/(?:live|embed)\/([^/?&]+)/)
        if (liveOrEmbedMatch) {
          return `https://www.youtube.com/embed/${liveOrEmbedMatch[1]}`
        }
      }
    } catch {
      // Fallback
    }

    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|live\/|.*[?&]v=))([^?&/]+)/,
    )
    return match ? `https://www.youtube.com/embed/${match[1]}` : ''
  }

  return (
    <PageTransition>
      <SEO
        title="Livestream"
        path="/livestream"
        description="Watch Bethesda Temple live worship services online."
      />

      <SectionHero
        eyebrow="Livestream"
        title="Join worship from wherever you are."
        copy="Watch our services live and stay connected wherever you are."
        image={images.worshipHall}
      />

      <section className="container-soft py-16">
        <div className="overflow-hidden rounded-[30px] bg-[#18324a] shadow-2xl shadow-[#18324a]/20">
          {loading ? (
            <div className="grid aspect-video place-items-center text-white">
              <p>Loading livestream...</p>
            </div>
          ) : stream?.isLive ? (
            <div>
              <iframe
                src={getYoutubeEmbedUrl(stream.youtubeUrl)}
                title={stream.title}
                className="aspect-video w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />

              <div className="p-6 text-white">
                <div className="flex items-center gap-2">
                  <Radio
                    size={18}
                    className="text-red-500 animate-pulse"
                  />
                  <span className="font-semibold tracking-wider text-xs">
                    LIVE NOW
                  </span>
                </div>

                <h2 className="mt-3 font-display text-4xl font-semibold">
                  {stream.title}
                </h2>

                {stream.description && (
                  <p className="mt-3 text-white/80">
                    {stream.description}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="grid aspect-video place-items-center bg-[radial-gradient(circle_at_center,rgba(140,192,235,0.28),transparent_22rem)] text-white p-6">
              <div className="max-w-2xl text-center">
                <Radio
                  size={42}
                  className="mx-auto text-[#8cc0eb]"
                />

                <h2 className="mt-6 font-display text-4xl font-semibold">
                  We are not live right now
                </h2>

                <p className="mt-3 text-white/80">
                  {stream?.title
                    ? stream.title
                    : 'Our services stream on Fridays (6:30 PM) and Sundays (11:00 AM).'}
                </p>

                {stream?.scheduledAt && (
                  <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm">
                    <CalendarDays size={16} />
                    Next Service:{' '}
                    {new Date(stream.scheduledAt).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  )
}
