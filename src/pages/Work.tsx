import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Discipline } from '@/types'
import { disciplineLabels, disciplineShortLabels, workProjects } from '@/data/projects'
import { useSeo } from '@/hooks/useSeo'
import { PageHeader } from '@/components/layout/PageHeader'
import { ProjectGrid } from '@/components/project/ProjectGrid'
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ScrollStatement } from '@/components/ui/ScrollStatement'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { site } from '@/data/site'
import { cn } from '@/utils/cn'

type Filter = 'all' | Discipline

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All work' },
  { id: 'engineering', label: disciplineLabels.engineering },
  { id: 'data', label: disciplineLabels.data },
  { id: 'ai', label: disciplineLabels.ai },
  { id: 'design', label: disciplineLabels.design },
]

const numberWords = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
const inWords = (n: number) => numberWords[n] ?? String(n)

/** The working method every case study is written against. */
const method = [
  {
    title: 'Frame the decision',
    body:
      'Each engagement begins by identifying the decision the system must support and the measurement that will ' +
      'prove it works. Requirements come from field observation — shadowing operators, reading the raw data — ' +
      'rather than from a specification alone.',
  },
  {
    title: 'Model the domain',
    body:
      'Core entities, states and invariants are made explicit in schemas, type systems and database constraints, ' +
      'so that invalid states are rejected by construction instead of being caught in review or in production.',
  },
  {
    title: 'Build for verification',
    body:
      'Automated tests, calibrated models, held-out evaluation sets and parallel runs establish that a system is ' +
      'correct before it replaces anything. Cutover follows the evidence, not the schedule.',
  },
  {
    title: 'Measure and hand over',
    body:
      'Outcomes are reported against an agreed baseline. Every delivery includes documentation, architecture ' +
      'decision records and runbooks, so the client’s own team can operate and extend the system.',
  },
] as const

export default function Work() {
  const [filter, setFilter] = useState<Filter>('all')

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([['all', workProjects.length]])
    workProjects.forEach((project) => {
      map.set(project.discipline, (map.get(project.discipline) ?? 0) + 1)
    })
    return map
  }, [])

  const visible = useMemo(
    () => (filter === 'all' ? workProjects : workProjects.filter((project) => project.discipline === filter)),
    [filter],
  )

  const summary = useMemo(() => {
    const disciplines = new Set(workProjects.map((project) => project.discipline))
    const years = workProjects.map((project) => Number(project.year)).filter(Number.isFinite)
    const first = Math.min(...years)
    const last = Math.max(...years)
    return {
      projects: workProjects.length,
      disciplines: disciplines.size,
      disciplineList: [...disciplines].map((d) => disciplineShortLabels[d]).join(', '),
      period: first === last ? String(first) : `${first} — ${last}`,
    }
  }, [])

  useSeo({
    title: 'Work',
    description:
      'Selected case studies in software engineering, applied AI, data science and brand design — each documenting ' +
      'the problem, the architecture and decisions behind the solution, and the measured outcome.',
    path: '/work',
  })

  return (
    <>
      <PageHeader
        eyebrow="Selected work"
        title={[
          `${inWords(summary.projects)} case studies,`,
          `${inWords(summary.disciplines).toLowerCase()} disciplines,`,
          'one method',
        ]}
        lead={
          'Production platforms, machine-learning systems, analytical studies and identity work. Each case study ' +
          'documents the constraint that started the project, the architecture and trade-offs behind the solution, ' +
          'and the outcome measured against a stated baseline.'
        }
        meta={[
          { label: 'Case studies', value: String(summary.projects).padStart(2, '0') },
          { label: 'Disciplines', value: summary.disciplineList },
          { label: 'Period', value: summary.period },
          { label: 'Structure', value: 'Problem · Approach · Build · Results' },
        ]}
      />

      {/* ---------- filter rail ---------- */}
      <div className="u-shell mt-14 md:mt-20">
        <Reveal y={12}>
          <div
            className="flex flex-wrap items-center gap-x-2 gap-y-3 border-y border-line py-4"
            role="group"
            aria-label="Filter projects by discipline"
          >
            {filters.map((item) => {
              const count = counts.get(item.id) ?? 0
              const isActive = filter === item.id
              if (count === 0) return null
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  aria-pressed={isActive}
                  className={cn(
                    'group flex items-center gap-2 border px-3.5 py-2 font-mono text-[0.68rem] tracking-[0.12em] uppercase',
                    'transition-colors duration-400 ease-[var(--ease-editorial)]',
                    isActive
                      ? 'border-accent bg-accent text-on-accent'
                      : 'border-line text-ink-muted hover:border-line-strong hover:text-ink',
                  )}
                >
                  {item.label}
                  <span className={cn('u-tabular text-[0.6rem]', isActive ? 'text-on-accent/70' : 'text-ink-faint')}>
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              )
            })}
          </div>
        </Reveal>
      </div>

      {/* ---------- case studies ---------- */}
      <section className="u-shell py-16 md:py-24" aria-label="Case studies">
        {/* The art-directed mosaic only tiles correctly with the full set, so a
            filtered view falls back to an even grid. */}
        <ProjectGrid projects={visible} uniform={filter === 'all' ? undefined : 'half'} />
      </section>

      {/* ---------- project index ---------- */}
      <section className="u-shell pb-20 md:pb-28" aria-labelledby="index-heading">
        <SectionHeading
          id="index-heading"
          index="01"
          label="Index"
          title={['Every project', 'at a glance']}
          lead="A reference summary of each engagement: the discipline, the role held, the year delivered and the headline result reported in the full case study."
        />

        <div className="mt-12 md:mt-16">
          {/* column labels */}
          <div
            aria-hidden="true"
            className="hidden grid-cols-12 gap-6 border-b border-line pb-3 md:grid"
          >
            <span className="u-eyebrow col-span-1 text-ink-faint">No.</span>
            <span className="u-eyebrow col-span-4 text-ink-faint">Project</span>
            <span className="u-eyebrow col-span-2 text-ink-faint">Discipline</span>
            <span className="u-eyebrow col-span-2 text-ink-faint">Role</span>
            <span className="u-eyebrow col-span-1 text-ink-faint">Year</span>
            <span className="u-eyebrow col-span-2 text-right text-ink-faint">Key result</span>
          </div>

          <RevealGroup as="ol" stagger={0.05}>
            {workProjects.map((project, index) => {
              const headline = project.study.results[0]
              return (
                <RevealItem as="li" key={project.slug}>
                  <Link
                    to={`/work/${project.slug}`}
                    className={cn(
                      'group grid grid-cols-12 gap-x-6 gap-y-2 border-b border-line py-6',
                      'transition-colors duration-300 hover:bg-surface/40 focus-visible:bg-surface/40',
                    )}
                  >
                    <span className="u-eyebrow u-tabular col-span-2 pt-1 text-ink-faint md:col-span-1">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="col-span-10 md:col-span-4">
                      <span className="block font-display text-[1.25rem] leading-tight font-medium text-ink transition-colors duration-300 group-hover:text-accent">
                        {project.title}
                      </span>
                      <span className="mt-1.5 block max-w-[44ch] text-[0.875rem] leading-snug text-ink-muted">
                        {project.tagline}
                      </span>
                    </span>
                    <span className="col-span-10 col-start-3 text-[0.875rem] text-ink-secondary md:col-span-2 md:col-start-auto md:pt-1">
                      {disciplineShortLabels[project.discipline]}
                      <span className="block text-[0.8125rem] text-ink-faint">{project.category}</span>
                    </span>
                    <span className="col-span-10 col-start-3 text-[0.875rem] text-ink-secondary md:col-span-2 md:col-start-auto md:pt-1">
                      {project.role.split('—')[0].trim()}
                    </span>
                    <span className="u-tabular col-span-10 col-start-3 text-[0.875rem] text-ink-secondary md:col-span-1 md:col-start-auto md:pt-1">
                      {project.year}
                    </span>
                    <span className="col-span-10 col-start-3 md:col-span-2 md:col-start-auto md:text-right">
                      {headline && (
                        <>
                          <span className="u-tabular block font-display text-[1.25rem] leading-tight font-medium text-ink">
                            {headline.value}
                          </span>
                          <span className="mt-1 block text-[0.8125rem] text-ink-faint">{headline.label}</span>
                        </>
                      )}
                    </span>
                  </Link>
                </RevealItem>
              )
            })}
          </RevealGroup>
        </div>
      </section>

      {/* ---------- method ---------- */}
      <section className="u-shell pb-20 md:pb-28" aria-labelledby="method-heading">
        <SectionHeading
          id="method-heading"
          index="02"
          label="Method"
          title={['How the work', 'is done']}
          lead="The disciplines differ; the method does not. These four principles run through every case study above, from a dispatch platform to a brand identity."
        />

        <RevealGroup className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 md:mt-16 md:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
          {method.map((step, index) => (
            <RevealItem key={step.title} className="border-t border-line pt-6">
              <p className="u-eyebrow u-tabular text-accent">{String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-5 font-display text-[1.25rem] leading-tight font-medium text-ink">{step.title}</h3>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-secondary">{step.body}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* ---------- call to action ---------- */}
      <section className="u-shell pb-24 md:pb-32">
        <Reveal y={16} className="flex flex-col items-start gap-8 border-t border-line pt-12 md:pt-16">
          <ScrollStatement className="max-w-[38ch] font-display text-[clamp(1.5rem,3vw,2.4rem)] leading-[1.15] font-medium tracking-[-0.03em] text-ink">
            If one of these problems resembles yours, I would welcome the conversation.
          </ScrollStatement>
          <p className="max-w-[52ch] text-lead text-ink-secondary">
            Share the context, the constraint and what success would look like. I reply to every enquiry within two
            working days.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <MagneticButton to="/contact" size="lg" withArrow>
              Start a project
            </MagneticButton>
            <ArrowLink href={`mailto:${site.email}`} direction="external">
              {site.email}
            </ArrowLink>
          </div>
        </Reveal>
      </section>
    </>
  )
}
