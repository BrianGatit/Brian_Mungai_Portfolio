import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import { cn } from '@/utils/cn'
import { easeEditorial } from '@/utils/motion'
import './hero.css'

/** Seconds each statement holds before the next replaces it. */
const HOLD = 5.6

const word: Variants = {
  hidden: { y: '0.55em', opacity: 0, filter: 'blur(8px)' },
  visible: (index: number) => ({
    y: '0em',
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: easeEditorial, delay: index * 0.06 },
  }),
  exit: (index: number) => ({
    y: '-0.4em',
    opacity: 0,
    filter: 'blur(6px)',
    transition: { duration: 0.4, ease: easeEditorial, delay: index * 0.025 },
  }),
}

interface IdentityLineProps {
  statements: readonly string[]
  /** Show the availability indicator — only when it is true. */
  available?: boolean
  availabilityLabel?: string
  /** Seconds before the first statement arrives. */
  delay?: number
  className?: string
}

/**
 * A compact identity line under the hero title: one statement at a time,
 * each focusing in word by word and lifting away when its turn ends, with a
 * counter and a thin bar that fills across its hold — and, when it is true,
 * a live availability indicator.
 *
 * Every statement is stacked invisibly in one grid cell, so the line is
 * always as tall as the longest and nothing below it moves. Screen readers
 * get all the statements once, as a list; the rotating copy is hidden from
 * them. It pauses in background tabs, and under reduced motion shows the
 * first statement, still.
 */
export function IdentityLine({ statements, available = false, availabilityLabel, delay = 0, className }: IdentityLineProps) {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const first = useRef(true)

  useEffect(() => {
    if (reduceMotion) return
    const begin = window.setTimeout(() => setStarted(true), delay * 1000)
    return () => window.clearTimeout(begin)
  }, [reduceMotion, delay])

  useEffect(() => {
    if (reduceMotion || !started || statements.length < 2) return
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(() => {
        first.current = false
        setIndex((current) => (current + 1) % statements.length)
        schedule()
      }, HOLD * 1000)
    }
    schedule()
    const onVisibility = () => {
      window.clearTimeout(timer)
      if (!document.hidden) schedule()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduceMotion, started, statements.length])

  const visible = reduceMotion || started
  const statement = statements[index]

  return (
    <div
      className={cn(
        'flex flex-col gap-5 border-y border-line py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-10',
        className,
      )}
    >
      <ul className="sr-only">
        {statements.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div aria-hidden className="flex min-w-0 items-center gap-5">
        {/* counter, with the hold bar beneath it */}
        <motion.span
          className="flex w-12 shrink-0 flex-col gap-2"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: visible ? 1 : 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="u-eyebrow u-tabular text-ink-faint">
            <span className="text-accent">{String(index + 1).padStart(2, '0')}</span> / {String(statements.length).padStart(2, '0')}
          </span>
          <span className="relative h-px w-full overflow-hidden bg-line">
            {visible && !reduceMotion && (
              <span
                key={index}
                className="hero-hold absolute inset-0 bg-accent"
                style={{ '--hold': `${HOLD}s` } as CSSProperties}
              />
            )}
          </span>
        </motion.span>

        <p className="grid min-w-0 font-display text-[clamp(1.05rem,1.8vw,1.5rem)] leading-snug font-medium tracking-[-0.02em] text-ink">
          {statements.map((item) => (
            <span key={item} className="invisible col-start-1 row-start-1">
              {item}
            </span>
          ))}
          <AnimatePresence mode="wait" initial={!reduceMotion}>
            {visible && (
              <motion.span key={statement} className="col-start-1 row-start-1" initial="hidden" animate="visible" exit="exit">
                {statement.split(' ').map((part, wordIndex) => (
                  <span key={wordIndex}>
                    {wordIndex > 0 && ' '}
                    <motion.span className="inline-block" variants={word} custom={first.current ? wordIndex : wordIndex + 2}>
                      {part}
                    </motion.span>
                  </span>
                ))}
              </motion.span>
            )}
          </AnimatePresence>
        </p>
      </div>

      {available && (
        <motion.p
          className="u-eyebrow flex shrink-0 items-center gap-2.5 text-ink"
          initial={reduceMotion ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: visible ? 1 : 0, x: visible ? 0 : 12 }}
          transition={{ duration: 0.8, ease: easeEditorial, delay: 0.3 }}
        >
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full rounded-full bg-accent" />
            <span
              aria-hidden
              className="absolute inline-flex size-full rounded-full bg-accent opacity-70 motion-safe:animate-ping"
            />
          </span>
          {availabilityLabel}
        </motion.p>
      )}
    </div>
  )
}
