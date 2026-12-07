/**
 * Shared plumbing for the hero's canvases: the pointer, the theme's colours,
 * a sized canvas and a render loop that only runs while it can be seen.
 */

export type RGB = [number, number, number]

export interface ScenePalette {
  dark: boolean
  ink: RGB
  accent: RGB
  /** The warm cream light. */
  cream: RGB
  page: RGB
}

function hexToRgb(value: string, fallback: RGB): RGB {
  const hex = value.trim().replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(hex)) return fallback
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)]
}

/** The current theme, read from the same CSS variables the page uses. */
export function readPalette(): ScenePalette {
  const root = document.documentElement
  const style = getComputedStyle(root)
  const dark = root.classList.contains('dark')
  return {
    dark,
    ink: hexToRgb(style.getPropertyValue('--ink'), dark ? [244, 242, 236] : [17, 17, 19]),
    accent: hexToRgb(style.getPropertyValue('--accent'), [255, 90, 46]),
    cream: dark ? [255, 225, 181] : [255, 236, 214],
    page: hexToRgb(style.getPropertyValue('--page'), dark ? [10, 10, 11] : [244, 242, 236]),
  }
}

export const rgba = ([r, g, b]: RGB, a: number) => `rgba(${r | 0},${g | 0},${b | 0},${a})`

/** Pointer, −1…1 across the viewport, eased toward its target each frame. */
export interface ScenePointer {
  x: number
  y: number
  tx: number
  ty: number
  /** Viewport position in px, for effects that sit under the cursor. */
  cx: number
  cy: number
  /** 0…1: whether a mouse is over the page. */
  presence: number
  tPresence: number
}

export function createPointer(): ScenePointer {
  return { x: 0, y: 0, tx: 0, ty: 0, cx: -9999, cy: -9999, presence: 0, tPresence: 0 }
}

export function easePointer(pointer: ScenePointer, amount = 0.06) {
  pointer.x += (pointer.tx - pointer.x) * amount
  pointer.y += (pointer.ty - pointer.y) * amount
  pointer.presence += (pointer.tPresence - pointer.presence) * 0.05
}

interface LoopOptions {
  /** The element whose visibility gates the loop. */
  root: HTMLElement
  canvas: HTMLCanvasElement
  /** Draw one frame. `t` is seconds since start; size is in CSS px. */
  draw: (ctx: CanvasRenderingContext2D, t: number, width: number, height: number) => void
  /** Called after resizes and theme changes. */
  onReset?: (width: number, height: number) => void
  /** Reduced motion: draw a single still frame on changes, no loop. */
  still: boolean
  /** Fine pointer only: follow the mouse. */
  pointer?: ScenePointer
}

/**
 * Sizes the canvas to its box (capped at 2× density), runs `draw` on every
 * animation frame while the root is on screen and the tab is visible, and
 * redraws once on resize or theme change. Returns a cleanup function.
 */
export function runScene({ root, canvas, draw, onReset, still, pointer }: LoopOptions) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  let width = 0
  let height = 0
  let frame = 0
  let visible = false
  const start = performance.now()

  const paint = () => draw(ctx, still ? 6 : (performance.now() - start) / 1000, width, height)

  const resize = () => {
    const box = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = box.width
    height = box.height
    canvas.width = Math.max(1, Math.round(width * dpr))
    canvas.height = Math.max(1, Math.round(height * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    onReset?.(width, height)
    if (still || !frame) paint()
  }

  const tick = () => {
    frame = 0
    if (!visible || document.hidden || still) return
    if (pointer) easePointer(pointer)
    paint()
    frame = requestAnimationFrame(tick)
  }
  const wake = () => {
    if (!frame && visible && !document.hidden && !still) frame = requestAnimationFrame(tick)
  }

  const sizeObserver = new ResizeObserver(resize)
  sizeObserver.observe(canvas)
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  viewObserver.observe(root)
  const themeObserver = new MutationObserver(() => {
    onReset?.(width, height)
    paint()
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('visibilitychange', wake)

  const onMove = (event: PointerEvent) => {
    if (!pointer || event.pointerType !== 'mouse') return
    pointer.tx = (event.clientX / window.innerWidth) * 2 - 1
    pointer.ty = (event.clientY / window.innerHeight) * 2 - 1
    pointer.cx = event.clientX
    pointer.cy = event.clientY
    pointer.tPresence = 1
  }
  const onLeave = () => {
    if (!pointer) return
    pointer.tx = 0
    pointer.ty = 0
    pointer.tPresence = 0
  }
  if (pointer && !still) {
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
  }

  return () => {
    if (frame) cancelAnimationFrame(frame)
    sizeObserver.disconnect()
    viewObserver.disconnect()
    themeObserver.disconnect()
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
  }
}
