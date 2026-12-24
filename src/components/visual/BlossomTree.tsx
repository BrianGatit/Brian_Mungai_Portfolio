import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '@/utils/cn'

/**
 * A dot-matrix blossom tree with petals drifting off it.
 *
 * The tree is generated once from a fixed seed — recursive branches, a canopy
 * of soft clusters around the branch tips, darkened where the limbs pass
 * through — and rasterised to an offscreen layer. Each frame only redraws that
 * layer, a few twinkling dots and the falling petals, so it stays cheap. The
 * loop pauses off-screen and in hidden tabs; with reduced motion it renders a
 * single still frame.
 */

const W = 1000
const H = 750
const GRID = 7
const MAX_PETALS = 52

type RGB = readonly [number, number, number]
const DEEP: RGB = [176, 86, 132]
const MID: RGB = [226, 132, 174]
const PALE: RGB = [255, 226, 239]
const BARK_DARK: RGB = [74, 56, 66]
const BARK_LIGHT: RGB = [214, 182, 196]

interface Dot {
  x: number
  y: number
  r: number
  a: number
  rgb: RGB
  canopy: boolean
}

interface Petal {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  sway: number
  phase: number
  flip: number
  spin: number
  rot: number
  age: number
}

interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  w1: number
  w2: number
}

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
]
const mix3 = (a: RGB, b: RGB, c: RGB, t: number): RGB => (t < 0.5 ? mix(a, b, t * 2) : mix(b, c, (t - 0.5) * 2))

function valueNoise(seed: number) {
  const hash = (x: number, y: number) => {
    let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
  const smooth = (t: number) => t * t * (3 - 2 * t)
  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const u = smooth(x - xi)
    const v = smooth(y - yi)
    const top = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * u
    const bottom = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * u
    return top + (bottom - top) * v
  }
}

/* ------------------------------------------------------------------ *\
   Growth: a tapered trunk that forks into curving limbs. Each limb is a
   chain of short segments whose heading wanders, leans towards the light
   and widens with every fork, which is what turns a binary tree into
   something that reads as wood.
\* ------------------------------------------------------------------ */

function growTree(rnd: () => number) {
  const segments: Segment[] = []
  const tips: { x: number; y: number; w: number }[] = []
  const MAX_DEPTH = 7

  const limb = (x: number, y: number, angle: number, length: number, width: number, depth: number) => {
    const steps = depth >= 5 ? 6 : 4
    const endWidth = width * 0.72
    let a = angle
    for (let s = 0; s < steps; s++) {
      a += (rnd() - 0.5) * 0.28
      // thick wood still reaches upward; thin wood is free to spread sideways
      a += (-Math.PI / 2 - a) * 0.05 * (depth / MAX_DEPTH)
      a = clamp(a, -Math.PI + 0.12, -0.12)
      const step = length / steps
      const nx = x + Math.cos(a) * step
      const ny = y + Math.sin(a) * step
      const w1 = width + (endWidth - width) * (s / steps)
      const w2 = width + (endWidth - width) * ((s + 1) / steps)
      segments.push({ x1: x, y1: y, x2: nx, y2: ny, w1, w2 })
      x = nx
      y = ny
    }

    if (depth === 0) {
      tips.push({ x, y, w: endWidth })
      return
    }

    // An uneven fork: a leader that keeps most of the girth, and a side limb.
    const spread = 0.5 + rnd() * 0.32 + (MAX_DEPTH - depth) * 0.03
    const leaderSide = rnd() < 0.5 ? -1 : 1
    limb(x, y, a + leaderSide * spread * 0.6, length * (0.72 + rnd() * 0.08), endWidth * 0.8, depth - 1)
    limb(x, y, a - leaderSide * spread, length * (0.66 + rnd() * 0.1), endWidth * 0.62, depth - 1)
    if (depth <= 4 && rnd() < 0.45) {
      limb(x, y, a + (rnd() - 0.5) * 0.5, length * 0.55, endWidth * 0.45, depth - 2 < 0 ? 0 : depth - 2)
    }
  }

  // trunk with a slight lean, split low into two main scaffold limbs
  const baseX = W / 2
  const baseY = 652
  limb(baseX, baseY, -Math.PI / 2, 150, 54, MAX_DEPTH)

  // root flare
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const a = side < 0 ? Math.PI - 0.18 - i * 0.22 : 0.18 + i * 0.22
      segments.push({
        x1: baseX + side * 6,
        y1: baseY - 18,
        x2: baseX + Math.cos(a) * (46 + i * 18) + side * 6,
        y2: baseY - 18 + Math.sin(a) * (24 + i * 6),
        w1: 22 - i * 6,
        w2: 3,
      })
    }
  }

  return { segments, tips }
}

function buildTree() {
  const rnd = random(20261224)
  const noise = valueNoise(7)
  const { segments, tips } = growTree(rnd)

  // hex-staggered grid the whole picture is quantised to
  const rowStep = GRID * 0.88
  const rows = Math.ceil((H - 40) / rowStep)
  const cols = Math.ceil((W - 40) / GRID) + 1
  const n = rows * cols
  const px = (r: number, c: number) => 20 + c * GRID + (r % 2 ? GRID / 2 : 0)
  const py = (r: number) => 20 + r * rowStep

  const barkDist = new Float32Array(n).fill(Infinity)
  const barkWidth = new Float32Array(n)
  const barkLit = new Float32Array(n)
  const bloom = new Float32Array(n)
  const bloomUp = new Float32Array(n)

  const rowRange = (y0: number, y1: number) => [
    Math.max(0, Math.floor((y0 - 20) / rowStep)),
    Math.min(rows - 1, Math.ceil((y1 - 20) / rowStep)),
  ]
  const colRange = (x0: number, x1: number) => [
    Math.max(0, Math.floor((x0 - 20) / GRID) - 1),
    Math.min(cols - 1, Math.ceil((x1 - 20) / GRID) + 1),
  ]

  // rasterise wood: signed distance to each tapered segment, plus which side is lit
  for (const s of segments) {
    const pad = Math.max(s.w1, s.w2) / 2 + GRID
    const [r0, r1] = rowRange(Math.min(s.y1, s.y2) - pad, Math.max(s.y1, s.y2) + pad)
    const [c0, c1] = colRange(Math.min(s.x1, s.x2) - pad, Math.max(s.x1, s.x2) + pad)
    const dx = s.x2 - s.x1
    const dy = s.y2 - s.y1
    const len2 = dx * dx + dy * dy || 1
    const len = Math.sqrt(len2)
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const x = px(r, c)
        const y = py(r)
        const t = clamp(((x - s.x1) * dx + (y - s.y1) * dy) / len2)
        const half = (s.w1 + (s.w2 - s.w1) * t) / 2
        const cx = s.x1 + dx * t
        const cy = s.y1 + dy * t
        const d = Math.hypot(x - cx, y - cy) - half
        const i = r * cols + c
        if (d < barkDist[i]) {
          barkDist[i] = d
          barkWidth[i] = half * 2
          // light from the upper left: the side of the limb facing it is brighter
          const side = ((x - cx) * -dy + (y - cy) * dx) / len / Math.max(half, 1)
          barkLit[i] = clamp(0.5 - side * 0.5 * Math.sign(dy || 1))
        }
      }
    }
  }

  // blossom: clusters around every tip and along the finest wood
  const blobs = tips.map((tip) => ({ x: tip.x, y: tip.y - 6, s: 17 + rnd() * 13, w: 0.95 + rnd() * 0.4 }))
  for (const s of segments) {
    if (Math.max(s.w1, s.w2) < 4.5 && rnd() < 0.55) {
      blobs.push({ x: (s.x1 + s.x2) / 2, y: (s.y1 + s.y2) / 2 - 4, s: 13 + rnd() * 11, w: 0.5 + rnd() * 0.4 })
    }
  }
  for (const b of blobs) {
    const pad = b.s * 3
    const [r0, r1] = rowRange(b.y - pad, b.y + pad)
    const [c0, c1] = colRange(b.x - pad, b.x + pad)
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const x = px(r, c)
        const y = py(r)
        const g = b.w * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (2 * b.s * b.s))
        const i = r * cols + c
        bloom[i] += g
        bloomUp[i] += g * clamp((b.y - y) / b.s, -1.5, 1.5)
      }
    }
  }

  const dots: Dot[] = []
  const T = 0.55
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      const x = px(r, c)
      const y = py(r)

      // clumps with sky between them
      const clump = noise(x / 46, y / 34) * 0.6 + noise(x / 15, y / 13) * 0.4
      const f = Math.min(bloom[i], 2.2) * clamp(0.1 + (clump - 0.3) * 1.9, 0, 1.4) * (0.9 + rnd() * 0.2)
      const isWood = barkDist[i] < 0
      // thick limbs show through the blossom; twigs disappear into it
      const woodShows = isWood && (barkWidth[i] > 4.5 || f < T * 1.2)

      if (woodShows) {
        const lit = barkLit[i] * (0.75 + noise(x / 9, y / 22) * 0.5)
        const inCrown = clamp(f / (T * 2))
        dots.push({
          x,
          y,
          r: barkWidth[i] > 7 ? 1.35 : 1.05,
          a: clamp(0.55 + lit * 0.4 - inCrown * 0.2),
          rgb: mix(BARK_DARK, BARK_LIGHT, clamp(lit)),
          canopy: false,
        })
      } else if (f > T) {
        // shade each cluster: lit on top, in shadow underneath, darker deeper in the crown
        const up = bloom[i] > 0 ? bloomUp[i] / bloom[i] : 0
        const shade = clamp(0.38 + up * 0.32 + (f - T) * 0.35 + (W / 2 - x) / 2600)
        dots.push({
          x,
          y,
          r: 0.7 + clamp((f - T) / 1.1) * 1.7,
          a: clamp(0.35 + shade * 0.6),
          rgb: mix3(DEEP, MID, PALE, shade),
          canopy: true,
        })
      } else if (f > T * 0.55 && rnd() < 0.3) {
        dots.push({ x, y, r: 0.65, a: 0.3, rgb: DEEP, canopy: true })
      } else if (y > 640 && y < 668 && Math.abs(x - W / 2) < 300 * (1 - rnd() * 0.35) && rnd() < 0.45) {
        // ground, with fallen petals collecting near the trunk
        const nearTrunk = 1 - Math.abs(x - W / 2) / 300
        dots.push({
          x,
          y,
          r: 0.8,
          a: 0.18 + nearTrunk * 0.3,
          rgb: rnd() < nearTrunk * 0.5 ? MID : BARK_LIGHT,
          canopy: false,
        })
      }
    }
  }

  const canopy = dots.filter((d) => d.canopy && d.r > 1.3)
  const sparkles = Array.from({ length: 170 }, () => ({
    dot: canopy[Math.floor(rnd() * canopy.length)],
    speed: 0.6 + rnd() * 1.4,
    phase: rnd() * Math.PI * 2,
  }))

  return { dots, canopy, sparkles }
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.moveTo(x, y - r)
  ctx.lineTo(x + r, y)
  ctx.lineTo(x, y + r)
  ctx.lineTo(x - r, y)
  ctx.closePath()
}

export function BlossomTree({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const tree = buildTree()
    const layer = document.createElement('canvas')
    const rnd = random(Date.now())
    const petals: Petal[] = []
    let spawnIn = 0
    let time = 0
    let view = { dpr: 1, scale: 1, ox: 0, oy: 0 }

    const spawn = () => {
      const source = tree.canopy[Math.floor(rnd() * tree.canopy.length)]
      petals.push({
        x: source.x,
        y: source.y,
        vx: -(12 + rnd() * 30),
        vy: 18 + rnd() * 26,
        size: 2.6 + rnd() * 3.2,
        sway: 10 + rnd() * 22,
        phase: rnd() * Math.PI * 2,
        flip: rnd() * Math.PI * 2,
        spin: 1.2 + rnd() * 2.6,
        rot: rnd() * Math.PI,
        age: 0,
      })
    }

    const step = (dt: number) => {
      time += dt
      spawnIn -= dt
      if (spawnIn <= 0 && petals.length < MAX_PETALS) {
        spawn()
        spawnIn = 0.16 + rnd() * 0.3
      }
      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i]
        p.age += dt
        p.vy = Math.min(p.vy + 6 * dt, 62)
        p.x += (p.vx + Math.sin(time * 1.6 + p.phase) * p.sway) * dt
        p.y += p.vy * dt
        p.flip += p.spin * dt
        p.rot += dt * 0.4
        if (p.y > H + 20 || p.x < -20) petals.splice(i, 1)
      }
    }

    const paintLayer = () => {
      const lctx = layer.getContext('2d')
      if (!lctx) return
      layer.width = canvas.width
      layer.height = canvas.height
      lctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.ox, view.dpr * view.oy)
      for (const d of tree.dots) {
        lctx.globalAlpha = d.a
        lctx.fillStyle = `rgb(${d.rgb[0]},${d.rgb[1]},${d.rgb[2]})`
        lctx.beginPath()
        diamond(lctx, d.x, d.y, d.r * 1.2)
        lctx.fill()
      }
    }

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = 1
      ctx.drawImage(layer, 0, 0)
      ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.ox, view.dpr * view.oy)

      ctx.fillStyle = 'rgb(255,240,246)'
      for (const s of tree.sparkles) {
        const glow = Math.max(0, Math.sin(time * s.speed + s.phase)) ** 6
        if (glow < 0.02) continue
        ctx.globalAlpha = glow * 0.75
        ctx.beginPath()
        diamond(ctx, s.dot.x, s.dot.y, s.dot.r * 1.5)
        ctx.fill()
      }

      for (const p of petals) {
        const alpha = clamp(p.age / 0.5) * clamp((H + 20 - p.y) / 120)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.scale(1, 0.25 + Math.abs(Math.cos(p.flip)) * 0.75)
        ctx.globalAlpha = alpha * 0.9
        ctx.fillStyle = 'rgb(246,176,206)'
        ctx.beginPath()
        ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = alpha * 0.7
        ctx.fillStyle = 'rgb(255,232,242)'
        ctx.beginPath()
        ctx.ellipse(-p.size * 0.2, -p.size * 0.1, p.size * 0.45, p.size * 0.28, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      const scale = Math.min(rect.width / W, rect.height / H)
      view = { dpr, scale, ox: (rect.width - W * scale) / 2, oy: (rect.height - H * scale) / 2 }
      paintLayer()
      draw()
    }

    // Start mid-fall so the first frame already has petals in the air.
    for (let i = 0; i < 360; i++) step(1 / 30)

    let frame = 0
    let last = 0
    let onScreen = false

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      step(dt)
      draw()
      frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (reduceMotion || frame || !onScreen || document.hidden) return
      last = 0
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) start()
      else stop()
    })
    intersection.observe(canvas)
    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    resize()

    return () => {
      stop()
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className={cn('block size-full', className)} role="presentation" aria-hidden />
}
