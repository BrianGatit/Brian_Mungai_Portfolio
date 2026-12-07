import type { RefObject } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { cn } from '@/utils/cn'
import './hero.css'

/**
 * The hero's scroll indicator: a slim capsule with a dot that runs down it
 * and fades, on a loop. It fades out once the page starts to move, and
 * clicking it glides to whatever section follows `target`.
 */
export function ScrollCue({ target, className }: { target: RefObject<HTMLElement | null>; className?: string }) {
  const reduceMotion = useReducedMotion()
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 160], [1, 0])

  function next() {
    const section = target.current?.nextElementSibling
    if (!section) return
    const top = section.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <motion.button
      type="button"
      onClick={next}
      style={{ opacity }}
      className={cn('group flex items-center gap-3.5 text-ink-faint transition-colors hover:text-ink', className)}
      aria-label="Scroll to the next section"
    >
      <span className="relative h-9 w-[1.4rem] rounded-full border border-line-strong transition-colors duration-500 group-hover:border-accent">
        <span className="hero-scroll-dot absolute top-2 left-1/2 h-1.5 w-[3px] -translate-x-1/2 rounded-full bg-accent" />
      </span>
      <span className="u-eyebrow">Scroll</span>
    </motion.button>
  )
}
