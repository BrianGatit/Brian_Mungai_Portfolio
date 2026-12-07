import { type CSSProperties } from 'react'
import { motion, useMotionValue, useReducedMotion, useTransform, type MotionStyle, type MotionValue } from 'motion/react'
import { cn } from '@/utils/cn'
import { maskTravel } from '@/utils/motion'

/** Heavy and unbouncy: an exponential ease-out, fast to start, long to settle. */
const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1]
/** For lines that draw: slow in, slow out. */
const easeDraw: [number, number, number, number] = [0.76, 0, 0.24, 1]

/*
 * The choreography, in seconds from `delay`:
 *
 *   0.10 ─ SOFTWARE rises out of its mask, blurred and large, into focus ─ 1.30
 *      0.32 ─ ENGINEER, the same, in sequence ─ 1.52
 *            1.00 ─ once the words have landed, the rule draws ─ 1.80
 *                    1.50 ─ the four crosshairs fade in, settling down ─ 2.30
 *                          1.74 ─ the square pops past full size, settles ─ 2.34
 *                                         2.40 → the square breathes, on a loop
 *
 * The words' exponential ease does nearly all its travel in the first third,
 * so by 1.0 both have visibly landed and are only settling.
 */
const T = {
  one: { at: 0.1 },
  two: { at: 0.32 },
  word: 1.2,
  rule: { at: 1, duration: 0.8 },
  cap: { at: 1.74, duration: 0.6, breathe: 2.4 },
  marks: { at: 1.5, duration: 0.8 },
} as const

const CORNERS = ['tl', 'tr', 'bl', 'br'] as const

/** When the composition has finished, relative to its `delay`. */
export const SIGNATURE_DURATION = T.cap.at + T.cap.duration

/** Letters that answer the pointer — spread across both lines, never adjacent. */
const SHIFTING = { one: new Set([1, 5]), two: new Set([3]) } as const

interface SignatureHeadingProps {
  /** Exactly two lines, set as one composition on a shared left edge. */
  lines: readonly [string, string]
  className?: string
  /** Seconds before the first letter rises. */
  delay?: number
  /**
   * Pointer position, −1…1 on each axis (0 at rest). Drives the lighting:
   * shadows fall away from it, a warm edge appears on the near side, and a
   * few letters shift by a couple of pixels. Leave at rest on touch.
   */
  pointerX?: MotionValue<number>
  pointerY?: MotionValue<number>
}

/**
 * The hero's typographic signature. Two lines on one left edge, line one set
 * tighter and so a little wider; an orange axis rule between them that runs
 * past the words and ends in a small square; a hairline crosshair in each
 * corner, like registration marks on a proof.
 *
 * The entrance is editorial and weighty: each word rises out of its mask from
 * below its baseline, starting blurred and slightly large, and snaps into
 * focus on an exponential ease-out; the second word follows in sequence. The
 * rule draws across once they have landed, the crosshairs settle in, and the
 * square pops onto the rule's end and then breathes, very slightly, for as long as it is seen.
 *
 * Hover opens the letters out a hair and warms them faintly. The pointer moves
 * only motion values and CSS variables, so it never re-renders anything.
 * Under reduced motion the composition is simply there, finished and still.
 */
export function SignatureHeading({ lines, className, delay = 0, pointerX, pointerY }: SignatureHeadingProps) {
  const reduceMotion = useReducedMotion()
  const intro = !reduceMotion

  const rest = useMotionValue(0)
  const lx = pointerX ?? rest
  const ly = pointerY ?? rest
  const shift = { x: useTransform(lx, (v) => v * 3), y: useTransform(ly, (v) => v * 2) }

  // A word rises out of its mask — starting blurred and a little large — and
  // snaps into focus as it lands. Inside it, each letter keeps its own
  // element for the pointer's shift and the hover spread.
  const word = (line: 'one' | 'two', text: string) => (
    <span className="u-mask">
      <motion.span
        className="inline-block origin-bottom-left"
        initial={intro ? { y: maskTravel, scale: 1.15, filter: 'blur(10px)' } : false}
        animate={{ y: '0%', scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: T.word, ease: easeOutExpo, delay: delay + T[line].at }}
      >
        {[...text].map((char, index) => (
          <motion.span
            key={index}
            className={cn('u-glyph', index === 0 && 'u-glyph--lead')}
            style={SHIFTING[line].has(index) ? { x: shift.x, y: shift.y } : undefined}
          >
            <span className="u-glyph-solid" style={{ '--i': index } as CSSProperties}>
              {char}
            </span>
          </motion.span>
        ))}
      </motion.span>
    </span>
  )

  const fadeLast = {
    initial: intro ? { opacity: 0, scale: 1.4 } : false,
    animate: { opacity: 1, scale: 1 },
    transition: { duration: T.marks.duration, ease: easeOutExpo, delay: delay + T.marks.at },
  } as const

  return (
    <motion.span
      className={cn('u-signature relative inline-block', className)}
      style={{ '--lx': lx, '--ly': ly } as MotionStyle}
    >
      {/* four crosshairs, one in each corner of the block — last to arrive */}
      {CORNERS.map((corner) => (
        <motion.span key={corner} aria-hidden className={`u-signature-mark u-signature-mark--${corner}`} {...fadeLast} />
      ))}

      {/* line one: tighter, so a little wider */}
      <span className="u-signature-one block w-fit whitespace-nowrap">{word('one', lines[0])}</span>

      {/* the axis: the rule draws across, then the square snaps onto its end */}
      <span aria-hidden className="u-signature-axis block">
        <motion.span
          className="u-signature-rule"
          initial={intro ? { scaleX: 0 } : false}
          animate={{ scaleX: 1 }}
          transition={{ duration: T.rule.duration, ease: easeDraw, delay: delay + T.rule.at }}
        />
        {/* the square pops past full size and settles, then breathes */}
        <span className="u-signature-cap">
          <motion.span
            className="block size-full"
            initial={intro ? { scale: 0 } : false}
            animate={{ scale: intro ? [0, 1.5, 1] : 1 }}
            transition={{ duration: T.cap.duration, times: [0, 0.45, 1], ease: 'easeOut', delay: delay + T.cap.at }}
          >
            <motion.span
              className="block size-full bg-accent"
              animate={intro ? { scale: [1, 1.25, 1] } : undefined}
              transition={{ duration: 2.6, ease: 'easeInOut', repeat: Infinity, delay: delay + T.cap.breathe }}
            />
          </motion.span>
        </span>
      </span>

      {/* line two: a touch smaller and more open */}
      <span className="u-signature-two relative block w-fit whitespace-nowrap">
        {word('two', lines[1])}
      </span>
    </motion.span>
  )
}
