import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '@/utils/cn'
import { createPointer, readPalette, rgba, runScene, type RGB, type ScenePalette } from './scene'

/* ------------------------------------------------------------------ *\
   Geometry — unit solids, centred on the origin
\* ------------------------------------------------------------------ */

type V3 = [number, number, number]
interface Solid {
  verts: V3[]
  faces: number[][]
}

/** A tall crystal: a hexagonal bipyramid with its girdle set high. */
function crystal(): Solid {
  const verts: V3[] = [[0, 1.15, 0], [0, -0.95, 0]]
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2
    verts.push([Math.cos(a) * 0.5, 0.18, Math.sin(a) * 0.5])
  }
  const faces: number[][] = []
  for (let i = 0; i < 6; i += 1) {
    const a = 2 + i
    const b = 2 + ((i + 1) % 6)
    faces.push([0, a, b], [1, b, a])
  }
  return { verts, faces }
}

const tetrahedron = (): Solid => ({
  verts: [[0.62, 0.62, 0.62], [-0.62, -0.62, 0.62], [-0.62, 0.62, -0.62], [0.62, -0.62, -0.62]],
  faces: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]],
})

/** A flattened octahedron — the diamond. */
const diamond = (): Solid => ({
  verts: [[1, 0, 0], [-1, 0, 0], [0, 0.55, 0], [0, -0.55, 0], [0, 0, 0.8], [0, 0, -0.8]],
  faces: [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [0, 4, 3], [4, 1, 3], [1, 5, 3], [5, 0, 3]],
})

function icosahedron(): Solid {
  const p = (1 + Math.sqrt(5)) / 2
  const raw: V3[] = [
    [-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p],
    [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1],
  ]
  const n = Math.hypot(1, p)
  return {
    verts: raw.map(([x, y, z]) => [x / n, y / n, z / n]),
    faces: [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ],
  }
}

/* ------------------------------------------------------------------ *\
   The composition — where each form sits and how it moves
\* ------------------------------------------------------------------ */

interface Form {
  solid: Solid
  /** Position, as a fraction of the canvas. */
  x: number
  y: number
  /** Size, as a fraction of the canvas's shorter reference side. */
  size: number
  /** Radians per second about x, y, z — y is a slow drift; x and z tumble. */
  spin: V3
  /** Seconds between tumbles: each one kicks the spring to a new pose. */
  kick: number
  /** The arrive–zoom–depart loop: its length in seconds, and where it starts (0…1). */
  cycle: [number, number]
  /** Float: amplitude (fraction of size reference), speed, phase. */
  float: [number, number, number]
  /** Pixels of drift with the pointer — nearer forms move further. */
  depth: number
  /** How far it rises (fraction of height) as the hero scrolls away. */
  rise: number
}

/** Kept to the right of the heading, as the shards were; drawn far to near. */
const FORMS: Form[] = [
  { solid: diamond(), x: 0.88, y: 0.86, size: 0.12, spin: [0.07, 0.13, 0.19], kick: 3.4, cycle: [12, 0.55], float: [0.014, 0.45, 2.1], depth: 14, rise: 0.12 },
  { solid: icosahedron(), x: 0.62, y: 0.1, size: 0.055, spin: [0.21, 0.17, 0.09], kick: 2.3, cycle: [9, 0.3], float: [0.02, 0.7, 4.2], depth: 22, rise: 0.3 },
  { solid: crystal(), x: 0.86, y: 0.3, size: 0.19, spin: [0.09, 0.16, 0.04], kick: 3, cycle: [14, 0.2], float: [0.016, 0.52, 0], depth: 30, rise: 0.22 },
  { solid: tetrahedron(), x: 0.69, y: 0.62, size: 0.085, spin: [0.23, 0.31, 0.12], kick: 2.6, cycle: [10, 0.8], float: [0.024, 0.82, 1.3], depth: 46, rise: 0.38 },
]

/**
 * The tumble: x and z rotation follow a target pose through an underdamped
 * spring (damping ratio ≈ 0.45), so each new pose overshoots a little and
 * settles — weight, as an object turning in zero gravity, not a motor.
 */
const SPRING = { stiffness: 7, damping: 2.4 }

/** Where a form is in its arrive → zoom → depart loop: scale and opacity. */
function lifecycle(life: number) {
  const smooth = (x: number) => x * x * (3 - 2 * x)
  const opacity = life < 0.18 ? smooth(life / 0.18) : life > 0.62 ? 1 - smooth((life - 0.62) / 0.38) : 1
  // a slow, steady zoom toward the viewer for the whole of its life
  return { scale: 0.7 + life * 0.65, opacity }
}

const normalize = ([x, y, z]: V3): V3 => {
  const n = Math.hypot(x, y, z) || 1
  return [x / n, y / n, z / n]
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3)

function rotate([x, y, z]: V3, ax: number, ay: number, az: number): V3 {
  // x, then y, then z
  let cy = Math.cos(ax)
  let sy = Math.sin(ax)
  ;[y, z] = [y * cy - z * sy, y * sy + z * cy]
  cy = Math.cos(ay)
  sy = Math.sin(ay)
  ;[x, z] = [x * cy + z * sy, -x * sy + z * cy]
  cy = Math.cos(az)
  sy = Math.sin(az)
  ;[x, y] = [x * cy - y * sy, x * sy + y * cy]
  return [x, y, z]
}

/** Camera distance in object units; larger is flatter. */
const FOCAL = 3.4

interface HeroFormsProps {
  className?: string
  /** Seconds before the forms start to arrive. */
  delay?: number
}

/**
 * The hero's floating forms, as solid low-poly objects.
 *
 * Each form is a real 3D solid drawn on one 2D canvas — few enough faces that
 * painter's-order sorting and per-face lighting cost nothing — so there is no
 * WebGL library to ship. They tumble on their x and z axes — each new pose
 * reached through a spring, so they overshoot and settle like weighted
 * objects in zero gravity — and float, each at its own speed. Each lives on
 * its own loop: it arrives small, zooms slowly toward the viewer, fades out
 * and returns, so the set is always quietly changing. They drift against the
 * pointer by their depth, and are lit by
 * an orange key light that follows the pointer and a warm cream fill, with a
 * specular glint on the facets that face the light and a soft shadow below.
 *
 * Decorative only. The loop runs only while the hero is on screen; under
 * reduced motion the forms are drawn once, still.
 */
export function HeroForms({ className, delay = 0 }: HeroFormsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const still = Boolean(reduceMotion)
    const pointer = createPointer()
    let palette: ScenePalette = readPalette()
    let narrow = false

    // Each form's tumble: current pose, velocity, target pose, next kick.
    let seed = 7
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    const tumble = FORMS.map((form) => ({ x: 0, z: 0, vx: 0, vz: 0, tx: 0, tz: 0, next: delay + form.kick * random() }))
    let last = 0

    const draw = (ctx: CanvasRenderingContext2D, t: number, width: number, height: number) => {
      const dt = Math.min(Math.max(t - last, 0), 0.05)
      last = t
      ctx.clearRect(0, 0, width, height)
      const unit = Math.min(width, height * 1.7)
      const scroll = still ? 0 : Math.min(Math.max(window.scrollY / Math.max(height, 1), 0), 1.4)
      const { dark, accent, cream, ink } = palette

      // The key light leans toward the pointer: the forms are lit from it.
      const key = normalize([0.55 + pointer.x * 0.6, 0.65 - pointer.y * 0.5, -0.75])
      const fill = normalize([-0.85, 0.15, -0.5])
      const half = normalize([key[0], key[1], key[2] - 1])
      const base: RGB = dark ? [22, 19, 17] : [233, 226, 214]
      const ambient = dark ? 0.55 : 0.82

      FORMS.forEach((form, index) => {
        const arrive = still ? 1 : easeOut((t - delay - index * 0.18) / 1.6)
        if (arrive <= 0) return

        // the tumble: kick the target now and then, let the spring chase it
        const spin = tumble[index]
        if (!still) {
          if (t >= spin.next) {
            spin.tx += (random() < 0.5 ? -1 : 1) * (0.7 + random() * 0.8)
            spin.tz += (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.7)
            spin.next = t + form.kick * (0.8 + random() * 0.4)
          }
          spin.vx += (SPRING.stiffness * (spin.tx - spin.x) - SPRING.damping * spin.vx) * dt
          spin.vz += (SPRING.stiffness * (spin.tz - spin.z) - SPRING.damping * spin.vz) * dt
          spin.x += spin.vx * dt
          spin.z += spin.vz * dt
        }

        // the loop: arrive small, zoom slowly toward the viewer, fade, return
        const life = still ? 0.4 : (((t - delay) / form.cycle[0] + form.cycle[1]) % 1 + 1) % 1
        const cycle = lifecycle(life)

        const [amp, speed, phase] = form.float
        const size = form.size * unit * (narrow ? 0.8 : 1) * (0.85 + arrive * 0.15) * cycle.scale
        // Parallax runs against the pointer — the forms sit behind the glass,
        // so they slide the opposite way, nearer ones further.
        const cx = form.x * width - pointer.x * form.depth + Math.cos(t * speed * 0.7 + phase) * amp * unit * 0.5
        const cy =
          form.y * height -
          pointer.y * form.depth * 0.6 +
          Math.sin(t * speed + phase) * amp * unit -
          scroll * form.rise * height +
          (1 - arrive) * 40
        const ax = form.spin[0] * t * 0.3 + spin.x + pointer.y * 0.35
        const ay = form.spin[1] * t * 0.5 + pointer.x * 0.45
        const az = form.spin[2] * t * 0.3 + spin.z

        const world = form.solid.verts.map((v) => rotate(v, ax, ay, az))
        const screen = world.map(([x, y, z]) => {
          const k = FOCAL / (FOCAL + z)
          return [cx + x * size * k, cy - y * size * k] as const
        })

        const alpha = arrive * cycle.opacity * (narrow ? 0.55 : 1) * (1 - Math.min(scroll, 1) * 0.45)
        if (alpha <= 0.002) return
        ctx.globalAlpha = alpha

        // a soft shadow beneath — smaller and fainter the higher it floats
        const lift = Math.sin(t * speed + phase) * 0.5 + 0.5
        const shadow = ctx.createRadialGradient(cx + size * 0.2, cy + size * 1.45, 0, cx + size * 0.2, cy + size * 1.45, size)
        shadow.addColorStop(0, rgba([0, 0, 0], (dark ? 0.42 : 0.14) * (1 - lift * 0.35)))
        shadow.addColorStop(1, rgba([0, 0, 0], 0))
        ctx.save()
        ctx.translate(cx + size * 0.2, cy + size * 1.45)
        ctx.scale(1, 0.2)
        ctx.translate(-(cx + size * 0.2), -(cy + size * 1.45))
        ctx.fillStyle = shadow
        ctx.beginPath()
        ctx.arc(cx + size * 0.2, cy + size * 1.45, size * (1 - lift * 0.15), 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        // faces, far to near, lit per face
        const faces = form.solid.faces
          .map((face) => {
            const [a, b, c] = face.map((i) => world[i])
            let n = normalize([
              (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
              (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
              (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
            ])
            // Convex and centred, so the outward normal points away from the origin.
            const centre: V3 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]
            if (dot(n, centre) < 0) n = [-n[0], -n[1], -n[2]]
            return { face, n, depth: centre[2] }
          })
          // The camera looks along +z, so a face is seen when its normal points back at it.
          .filter(({ n }) => n[2] < 0.02)
          .sort((p, q) => q.depth - p.depth)

        for (const { face, n } of faces) {
          const diffuse = Math.max(0, dot(n, key))
          const soft = Math.max(0, dot(n, fill))
          // Blinn–Phong: the half-vector between the light and the camera (−z).
          const spec = Math.pow(Math.max(0, dot(n, half)), 26)
          const colour = [0, 1, 2].map(
            (i) => base[i] * ambient + accent[i] * diffuse * 0.62 + cream[i] * soft * 0.3 + 255 * spec * 0.55,
          ) as RGB
          ctx.beginPath()
          face.forEach((i, k) => (k ? ctx.lineTo(screen[i][0], screen[i][1]) : ctx.moveTo(screen[i][0], screen[i][1])))
          ctx.closePath()
          ctx.fillStyle = rgba(colour.map((c) => Math.min(255, c)) as RGB, 1)
          ctx.fill()
          // a hairline on each edge keeps the facets crisp, brighter where lit
          ctx.strokeStyle = rgba(dark ? cream : ink, (dark ? 0.08 : 0.06) + spec * 0.35)
          ctx.lineWidth = 0.75
          ctx.stroke()
        }
      })
      ctx.globalAlpha = 1
    }

    return runScene({
      root,
      canvas,
      draw,
      still,
      pointer,
      onReset: (width) => {
        palette = readPalette()
        narrow = width < 640
      },
    })
  }, [reduceMotion, delay])

  return (
    <div ref={rootRef} aria-hidden className={cn('pointer-events-none', className)}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  )
}
