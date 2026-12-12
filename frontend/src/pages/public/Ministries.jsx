import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ContentCard } from '@/components/ui/ContentCard'
import { CTA } from '@/components/ui/CTA'
import { PageTransition } from '@/components/common/PageTransition'
import { SectionHero } from '@/components/ui/SectionHero'
import { SEO } from '@/components/common/SEO'
import { RevealPage } from '@/components/ui/shared'
import { ministries } from '@/utils/content'
import { images } from '@/utils/images'

export default function Ministries() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '')
      const el = document.getElementById(id)
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 150)
      }
    }
  }, [location.hash])

  return (
    <PageTransition>
      <SEO
        title="Ministries"
        path="/ministries"
        description="Explore youth, village outreach, Sunday school, and men's & women's ministries at Bethesda Temple."
      />
      <RevealPage>
        <SectionHero
          eyebrow="Ministries"
          title="Every generation has a place to grow and serve."
          copy="Our ministries are designed with safety, discipleship, meaningful service, and spiritual formation at the centre."
          image={images.volunteers}
        />
        <section className="container-soft py-16" aria-labelledby="ministries-list-heading">
          <h2 id="ministries-list-heading" className="sr-only">Ministry areas</h2>
          <ul className="grid gap-6 md:grid-cols-2">
            {ministries.map((ministry) => {
              const Icon = ministry.icon
              return (
                <li id={ministry.slug} key={ministry.slug} className="reveal scroll-mt-28">
                  <ContentCard title={ministry.title} meta={ministry.eyebrow}>
                    <p className="leading-7">{ministry.summary}</p>
                    <p className="mt-3 leading-7">
                      Volunteer teams are trained, background-checked where appropriate, and supported
                      with clear pastoral oversight.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <Link
                        to={ministry.to}
                        className="btn-outline"
                        aria-label={`Explore ${ministry.title}`}
                      >
                        <Icon size={16} aria-hidden="true" />
                        Explore Ministry
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </div>
                  </ContentCard>
                </li>
              )
            })}
          </ul>
        </section>
        <CTA
          eyebrow="Get involved"
          title="Find your next step."
          copy="Serve with a team, join a group, or let us help you discern where your gifts can bless others."
          action="Volunteers"
          to="/volunteer"
        />
      </RevealPage>
    </PageTransition>
  )
}
