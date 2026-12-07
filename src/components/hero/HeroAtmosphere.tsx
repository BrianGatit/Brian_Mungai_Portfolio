import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '@/utils/cn'
import { createPointer, readPalette, rgba, runScene, type ScenePalette } from './scene'
import './hero.css'

interface Particle {
  x: number
  y: number
  /** 0.25 (far) … 1 (near): size, brightness and parallax all scale with it. */
  z: number
  r: number
  vx: number
  vy: number
  twinkle: number
  warm: boolean
}

/** Deterministic, so the field looks the same on every visit. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function makeParticles(width: number, height: number): Particle[] {
  const rnd = seeded(20260)
  // Density scales with area; a phone gets a few dozen, a wide screen ~90.
  const count = Math.round(Math.min(Math.max((width * height) / 16000, 24), width < 640 ? 36 : 90))
  return Array.from({ length: count }, () => {
    const z = 0.25 + rnd() * 0.75
    return {
      x: rnd(),
      y: rnd(),
      z,
      r: 0.5 + z * 1.1,
      vx: (rnd() - 0.5) * 0.006,
      vy: -(0.004 + rnd() * 0.01) * z,
      twinkle: rnd() * Math.PI * 2,
      warm: rnd() < 0.12,
    }
  })
}

/**
 * The hero's atmosphere, behind everything in it:
 *  - a very faint grid, perfectly still, that fades in as the page opens;
 *  - slow ambient light — two soft warm pools drifting on a long loop;
 *  - particles drifting upward at three depths, the near ones moving further
 *    with the pointer and brightening a little as it passes;
 *  - an orange glow that drifts slowly after the cursor and fades out when
 *    it leaves.
 * As the hero scrolls away the whole layer recedes.
 *
 * One canvas and one loop, which run only while the hero is on screen. Touch
 * screens get the drift without the pointer; reduced motion gets one still
 * frame and no glow.
 */
export function HeroAtmosphere({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const glow = glowRef.current
    if (!root || !canvas || !glow) return

    const still = Boolean(reduceMotion)
    const pointer = createPointer()
    let palette: ScenePalette = readPalette()
    let particles: Particle[] = []
    let last = 0
    let glowX: number | null = null
    let glowY: number | null = null

    const draw = (ctx: CanvasRenderingContext2D, t: number, width: number, height: number) => {
      const dt = Math.min(t - last, 0.05)
      last = t
      ctx.clearRect(0, 0, width, height)

      const box = root.getBoundingClientRect()
      const scroll = Math.min(Math.max(-box.top / Math.max(box.height, 1), 0), 1)
      // the pointer, in this layer's own px
      const px = pointer.cx - box.left
      const py = pointer.cy - box.top

      for (const p of particles) {
        if (!still) {
          p.x += p.vx * dt
          p.y += p.vy * dt
          if (p.y < -0.03) p.y += 1.06
          if (p.x < -0.03) p.x += 1.06
          if (p.x > 1.03) p.x -= 1.06
        }
        const x = p.x * width + pointer.x * 16 * p.z
        const y = p.y * height + pointer.y * 11 * p.z - scroll * 120 * p.z
        const near = Math.max(0, 1 - Math.hypot(x - px, y - py) / 160) * pointer.presence
        const shimmer = still ? 0.8 : 0.6 + 0.4 * Math.sin(t * 0.8 + p.twinkle)
        const alpha = ((palette.dark ? 0.1 : 0.08) + p.z * (palette.dark ? 0.32 : 0.22)) * shimmer + near * 0.35
        ctx.fillStyle = rgba(p.warm ? palette.accent : palette.ink, Math.min(alpha, 0.85))
        ctx.beginPath()
        ctx.arc(x, y, p.r + near * 0.8, 0, Math.PI * 2)
        ctx.fill()
      }

      if (still) return
      // The glow trails the cursor slowly — light drifting after it rather
      // than a spotlight pinned to it. It starts where the pointer first is.
      if (glowX === null || glowY === null) {
        glowX = px
        glowY = py
      }
      glowX += (px - glowX) * 0.045
      glowY += (py - glowY) * 0.045
      glow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`
      glow.style.opacity = (pointer.presence * (1 - scroll * 0.6)).toFixed(3)
      root.style.opacity = (1 - scroll * 0.55).toFixed(3)
    }

    return runScene({
      root,
      canvas,
      draw,
      still,
      pointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches ? pointer : undefined,
      onReset: (width, height) => {
        palette = readPalette()
        if (!particles.length || Math.abs(particles.length - makeParticles(width, height).length) > 8) {
          particles = makeParticles(width, height)
        }
      },
    })
  }, [reduceMotion])

  return (
    <div ref={rootRef} aria-hidden className={cn('hero-atmosphere', className)}>
      <div className="hero-ambient" />
      <div className="hero-grid" />
      <canvas ref={canvasRef} className="absolute inset-0 block size-full" />
      <div ref={glowRef} className="hero-glow" />
    </div>
  )
}
