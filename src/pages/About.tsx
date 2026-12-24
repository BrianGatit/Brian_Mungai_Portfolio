import { stats, story, services } from '@/data/site'
import { useSeo } from '@/hooks/useSeo'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal'
import { ProjectVisual } from '@/components/visual/ProjectVisual'

export default function About() {
  useSeo({
    title: 'About',
    description:
      'Brian Munga is a multidisciplinary technologist working across software engineering, data science, AI and visual design — from Nairobi, Kenya.',
    path: '/about',
  })

  return (
    <section className="u-shell pt-32 pb-20 md:pt-40 md:pb-28" aria-labelledby="about-heading">
      <SectionHeading
        id="about-heading"
        as="h1"
        label="About"
        title={['A designer who', 'ships, an engineer', 'who measures']}
      />

      <div className="mt-14 grid grid-cols-1 gap-12 md:mt-20 lg:grid-cols-12 lg:gap-16">
        {/* A specimen plate rather than a photograph — artwork only, no lettering. */}
        <Reveal className="lg:col-span-5" y={20}>
          <div className="relative aspect-[4/5] overflow-hidden border border-line bg-surface">
            <ProjectVisual seed="practice-specimen-plate" discipline="design" textless />
          </div>
        </Reveal>

        <div className="lg:col-span-7">
          <RevealGroup stagger={0.1}>
            {story.map((paragraph, index) => (
              <RevealItem key={index}>
                <p
                  className={
                    index === 0
                      ? 'max-w-[52ch] font-display text-[clamp(1.2rem,1.9vw,1.6rem)] leading-[1.42] tracking-[-0.02em] text-ink'
                      : 'mt-6 max-w-[60ch] text-[1.0625rem] leading-[1.75] text-ink-secondary'
                  }
                >
                  {paragraph}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>

          {/* statistics */}
          <RevealGroup
            as="dl"
            className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-line pt-10 lg:grid-cols-4"
            stagger={0.07}
          >
            {stats.map((stat) => (
              <RevealItem key={stat.label} className="flex flex-col">
                <dd className="order-1 font-display text-[clamp(2.2rem,3.6vw,3.2rem)] leading-none font-medium tracking-[-0.04em] text-ink">
                  {stat.value}
                  <span className="text-accent">{stat.suffix}</span>
                </dd>
                <dt className="order-2 mt-3 max-w-[18ch] font-mono text-[0.65rem] leading-relaxed tracking-[0.12em] text-ink-muted uppercase">
                  {stat.label}
                </dt>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>

      {/* services */}
      <RevealGroup className="mt-20 grid grid-cols-1 gap-px bg-line md:mt-28 lg:grid-cols-3" stagger={0.08}>
        {services.map((service, index) => (
          <RevealItem key={service.id} className="flex flex-col gap-5 bg-page p-6 md:p-8">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[1.125rem] font-medium tracking-[-0.02em] text-ink md:text-[1.25rem]">
                {service.title}
              </h2>
              <span className="u-eyebrow text-ink-faint u-tabular">{`0${index + 1}`}</span>
            </div>
            <p className="max-w-[40ch] text-[0.9375rem] leading-relaxed text-ink-secondary">{service.body}</p>
            <ul className="mt-auto flex flex-col gap-2 border-t border-line pt-5">
              {service.deliverables.map((deliverable) => (
                <li key={deliverable} className="flex items-center gap-2.5 text-[0.875rem] text-ink-muted">
                  <span aria-hidden className="h-px w-3 bg-accent" />
                  {deliverable}
                </li>
              ))}
            </ul>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}
