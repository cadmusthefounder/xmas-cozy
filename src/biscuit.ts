import { createElement, Heart, Undo2, Eraser, X } from 'lucide'

const panel = document.createElement('section')
panel.id = 'biscuit'
panel.popover = 'auto'
panel.setAttribute('role', 'dialog')
panel.setAttribute('aria-label', 'Decorate a gingerbread heart')
panel.innerHTML = `
  <header><span>Draw with icing</span><button class="close" aria-label="Close cookie"></button></header>
  <canvas width="960" height="960" aria-label="Draw on the cookie"></canvas>
  <div class="tools">
    <button aria-label="Heart border" aria-pressed="false"></button>
    <button aria-label="Undo" disabled></button>
    <button aria-label="Clear icing" disabled></button>
  </div>`
document.body.append(panel)
const buttons = panel.querySelectorAll('button')
const [close, heart, undo, clear] = buttons
;[X, Heart, Undo2, Eraser].forEach((icon, i) => {
  buttons[i].append(
    createElement(icon, { 'aria-hidden': 'true', 'stroke-width': 1.6 }),
  )
  buttons[i].title = buttons[i].getAttribute('aria-label')!
})

const biscuit = panel.querySelector('canvas')!
const ctx = biscuit.getContext('2d')!
const base = new Image()
const strokes: Path2D[] = []
const outline =
  'M480 841 C358 745 75 478 75 310 C75 112 300 16 431 188 Q480 258 529 188 C660 16 885 112 885 310 C885 478 602 745 480 841Z'
const border = new Path2D(outline)
const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path')
guide.setAttribute('d', outline)
const length = guide.getTotalLength()
// Place each sugar bead just inside the outline along its inward normal.
const dots = Array.from({ length: 56 }, (_, i) => {
  const s = (length * (i + 0.5)) / 56
  const p = guide.getPointAtLength(s)
  const q = guide.getPointAtLength(s + 1)
  const x = p.x - 36 * (q.y - p.y)
  const y = p.y + 36 * (q.x - p.x)
  return { x, y }
})
// The two normals meet at the point of the heart.
dots[0] = { x: 480, y: 789 }
dots.pop()
let borderOn = false
let frame = 0
let tip: { x: number; y: number; id: number } | undefined
let pixels: Uint8ClampedArray

// A narrow highlight above the sugar and a warm contact shadow below it.
function pipe(path: Path2D, size: number) {
  const coat = (color: string, width: number, dy: number) => {
    ctx.save()
    ctx.translate(0, size * dy)
    ctx.strokeStyle = color
    ctx.lineWidth = size * width
    ctx.stroke(path)
    ctx.restore()
  }
  coat('#47210866', 1.2, 0.24)
  coat('#875435', 1, 0.16)
  coat('#ddc3a0', 1, 0.07)
  coat('#fff5de', 0.94, -0.04)
  coat('#fffef6', 0.48, -0.19)
}

function paint(progress = 1) {
  if (!base.naturalWidth) return
  ctx.clearRect(0, 0, 960, 960)
  ctx.drawImage(base, 0, 0)
  ctx.save()
  ctx.globalCompositeOperation = 'source-atop'
  ctx.lineCap = ctx.lineJoin = 'round'
  if (borderOn) {
    ctx.setLineDash([length * progress, length])
    pipe(border, 18)
    ctx.setLineDash([])
    const beads = [new Path2D(), new Path2D()]
    for (let i = 0; i < dots.length * progress; i++) {
      const { x, y } = dots[i]
      beads[i % 2].moveTo(x, y)
      beads[i % 2].lineTo(x + 0.1, y)
    }
    pipe(beads[0], 12)
    pipe(beads[1], 16)
  }
  for (const stroke of strokes) pipe(stroke, 25)
  ctx.restore()
  undo.disabled = clear.disabled = !borderOn && !strokes.length
  heart.setAttribute('aria-pressed', String(borderOn))
}
base.onload = () => {
  paint()
  pixels = ctx.getImageData(0, 0, 960, 960).data
  heart.disabled = false
}
heart.disabled = true

heart.onclick = () => {
  cancelAnimationFrame(frame)
  borderOn = !borderOn
  const paused = document.querySelector('#motion[aria-pressed=false]')
  if (
    !borderOn ||
    paused ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return paint()
  const start = performance.now()
  const step = (now: number) => {
    const p = Math.max(0, Math.min(1, (now - start) / 1400))
    paint(p)
    if (p < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
}
undo.onclick = () => {
  cancelAnimationFrame(frame)
  tip = undefined
  if (strokes.length) strokes.pop()
  else borderOn = false
  paint()
}
clear.onclick = () => {
  cancelAnimationFrame(frame)
  tip = undefined
  strokes.length = 0
  borderOn = false
  paint()
}
function point(e: PointerEvent) {
  const rect = biscuit.getBoundingClientRect()
  return {
    x: ((e.clientX - rect.left) * 960) / rect.width,
    y: ((e.clientY - rect.top) * 960) / rect.height,
    id: e.pointerId,
  }
}
biscuit.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || !pixels) return
  const p = point(e)
  if (!pixels[4 * (Math.floor(p.y) * 960 + Math.floor(p.x)) + 3]) return
  cancelAnimationFrame(frame)
  biscuit.setPointerCapture(e.pointerId)
  tip = p
  const stroke = new Path2D()
  stroke.moveTo(p.x, p.y)
  stroke.lineTo(p.x + 0.1, p.y)
  strokes.push(stroke)
  paint()
}
biscuit.onpointermove = (e) => {
  if (!tip || tip.id !== e.pointerId) return
  const p = point(e)
  const prev = tip
  if (Math.hypot(prev.x - p.x, prev.y - p.y) < 2) return
  strokes[strokes.length - 1].quadraticCurveTo(
    prev.x,
    prev.y,
    (prev.x + p.x) / 2,
    (prev.y + p.y) / 2,
  )
  tip = p
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => paint())
}
biscuit.onlostpointercapture = () => {
  if (tip) {
    strokes.at(-1)?.lineTo(tip.x, tip.y)
    tip = undefined
    paint()
  }
}
close.onclick = () => panel.hidePopover()
panel.ontoggle = () => {
  if (panel.matches(':popover-open')) return
  cancelAnimationFrame(frame)
  tip = undefined
  paint()
  window.dispatchEvent(new Event('biscuit-change'))
}

export function openBiscuit() {
  if (!base.src) base.src = 'media/biscuit.webp'
  panel.showPopover()
}
export function getBiscuit() {
  return borderOn || strokes.length ? biscuit : null
}
