import { createElement, Eraser } from 'lucide'

const glass = document.createElement('section')
glass.id = 'glass'
glass.popover = 'auto'
glass.setAttribute('role', 'dialog')
glass.setAttribute('aria-label', 'Draw on the window')
glass.innerHTML = `
  <img alt="The fjord at dusk" draggable="false">
  <canvas aria-label="Trace the other half of the heart"></canvas>
  <button class="close" aria-label="Close window"></button>
  <button class="erase" aria-label="Erase my drawing"></button>`
document.body.append(glass)
const [close, clear] = glass.querySelectorAll('button')
clear.append(
  createElement(Eraser, { 'aria-hidden': 'true', 'stroke-width': 1.6 }),
)
clear.title = 'Erase my drawing'
const scene = glass.querySelector('img')!
const fog = glass.querySelector('canvas')!
const ctx = fog.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
let radius = 1,
  frame = 0,
  resizeFrame = 0
let tip: { x: number; y: number; id: number } | undefined

// Use the same photograph for the clear view and for light scattered by the mist.
// Reducing it to a tiny texture first gives a soft blur on mobile Safari too.
// Store finger strokes in heart-sized units, so rotating a phone can
// redraw them against a different crop of the fjord.
type Point = { x: number; y: number }
const strokes: Point[][] = []
let side = 0
function prepare() {
  const tall = matchMedia('(max-aspect-ratio: 1/1)').matches
  const src =
    document.querySelector<HTMLImageElement>('#room img')?.currentSrc ||
    (tall ? 'portrait.jpg' : 'cabin.jpg')
  if (scene.getAttribute('src') !== src) {
    scene.src = src
    return
  }
  if (!scene.naturalWidth || !glass.matches(':popover-open')) return
  const w = glass.clientWidth,
    h = glass.clientHeight
  const [cx, cy, sw, sh] = tall ? [692, 782, 406, 824] : [1100, 365, 884, 570]
  const scale = Math.max(w / sw, h / sh)
  const x = Math.min(scene.naturalWidth - w / scale, cx - w / scale / 2),
    y = cy - h / scale / 2
  Object.assign(scene.style, {
    width: scene.naturalWidth * scale + 'px',
    height: scene.naturalHeight * scale + 'px',
    left: -x * scale + 'px',
    top: -y * scale + 'px',
  })
  const dpr = Math.min(devicePixelRatio, 1540 / Math.max(w, h))
  fog.width = Math.round(w * dpr)
  fog.height = Math.round(h * dpr)
  radius = Math.max(12, Math.min(25, Math.min(w, h) * 0.032)) * dpr
  const blur = document.createElement('canvas')
  blur.width = Math.ceil(w / 9)
  blur.height = Math.ceil(h / 9)
  blur
    .getContext('2d')!
    .drawImage(scene, x, y, w / scale, h / scale, 0, 0, blur.width, blur.height)
  side = Math.min(fog.width * 0.68, fog.height * 0.68)
  mist(blur)
  trace(!strokes.length)
  for (const stroke of strokes) {
    for (const p of stroke) {
      const x = fog.width / 2 + p.x * side
      const y = fog.height / 2 + p.y * side
      wipe(x, y)
      tip = { x, y, id: -1 }
    }
    tip = undefined
  }
  clear.disabled = !strokes.length
}

const frost = document.createElement('canvas')
function mist(blur: HTMLCanvasElement) {
  const w = (frost.width = fog.width),
    h = (frost.height = fog.height)
  const c = frost.getContext('2d')!
  c.drawImage(blur, 0, 0, w, h)
  const tint = c.createLinearGradient(0, 0, 0, h)
  tint.addColorStop(0, '#90bed670')
  tint.addColorStop(0.55, '#c6e2ef8e')
  tint.addColorStop(1, '#7799ac80')
  c.fillStyle = tint
  c.fillRect(0, 0, w, h)
  // Irregular clouds of condensation and a finer crystalline grain.
  const tile = document.createElement('canvas')
  const grain = tile.getContext('2d')!
  for (const step of [60, 14, 3, 1]) {
    tile.width = Math.ceil(w / step)
    tile.height = Math.ceil(h / step)
    const noise = grain.createImageData(tile.width, tile.height)
    for (let i = 0; i < noise.data.length; i += 4) {
      noise.data[i] =
        noise.data[i + 1] =
        noise.data[i + 2] =
          Math.random() * 255
      noise.data[i + 3] = 255
    }
    grain.putImageData(noise, 0, 0)
    c.globalAlpha = step === 1 ? 0.1 : 0.06
    c.drawImage(tile, 0, 0, w, h)
  }
  c.globalAlpha = 1
  const glow = (x: number, y: number, r: number, color: string) => {
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, color)
    light.addColorStop(1, '#ffe3aa00')
    c.fillStyle = light
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  glow(-w * 0.05, h * 0.52, Math.min(w, h) * 0.56, '#ffc580a0')
  glow(w, h * 0.04, Math.min(w, h) * 0.35, '#fff1c171')
  for (let i = 0; i < 16; i++) {
    const x = w * 0.1 * Math.random(),
      y = h * Math.random()
    const r = radius * (0.23 + Math.random() * 0.7)
    glow(x, y, r * 2.5, '#ffe6b15e')
    c.fillStyle = '#fff1bb4d'
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  // The lower rim catches the reflected sky. Vary the focus and size of beads.
  tile.width = tile.height = 32
  const rim = grain.createLinearGradient(0, 2, 0, 30)
  rim.addColorStop(0, '#163a59aa')
  rim.addColorStop(0.38, '#224a6021')
  rim.addColorStop(0.8, '#e7f6ff6b')
  rim.addColorStop(1, '#ffffff')
  grain.fillStyle = rim
  grain.beginPath()
  grain.arc(16, 16, 14, 0, Math.PI * 2)
  grain.fill()
  grain.fillStyle = '#fff9'
  grain.fillRect(10, 6, 5, 2)
  for (let i = 0; i < (w * h) / 135; i++) {
    const r = (1 + Math.random() ** 5 * 8) * Math.max(1, radius / 26)
    c.globalAlpha = 0.32 + Math.random() * 0.6
    c.drawImage(
      tile,
      Math.random() * w,
      Math.random() * h,
      r,
      r * (1 + Math.random() * 0.45),
    )
  }
}

function reset() {
  cancelAnimationFrame(frame)
  tip = undefined
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(frost, 0, 0)
  clear.disabled = true
}
function wipe(x: number, y: number, pressure = 1) {
  const dx = tip ? x - tip.x : 0,
    dy = tip ? y - tip.y : 0
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (radius * 0.32)))
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < count; i++) {
    const a = x - (dx * i) / count,
      b = y - (dy * i) / count
    const r = radius * pressure * (0.96 + 0.04 * Math.sin((a + b) / 30))
    const brush = ctx.createRadialGradient(a, b, r * 0.61, a, b, r)
    brush.addColorStop(0, '#000')
    brush.addColorStop(0.68, '#0005')
    brush.addColorStop(1, '#0000')
    ctx.fillStyle = brush
    ctx.fillRect(a - r, b - r, r * 2, r * 2)
  }
}
function trace(animate: boolean) {
  reset()
  const w = fog.width,
    h = fog.height
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', 'M50 94 C38 80 4 53 5 32 C6 6 32 2 50 28')
  const n = Math.ceil((side * 1.6) / (radius * 0.28))
  const length = path.getTotalLength()
  const instant =
    !animate ||
    reduced.matches ||
    document.querySelector('#motion[aria-pressed=false]')
  const start = performance.now()
  let i = 0
  function step(now: number) {
    const p = instant ? 1 : Math.max(0, Math.min(1, (now - start) / 880))
    while (i <= p * n) {
      const q = path.getPointAtLength((length * i) / n)
      const x = w * 0.5 + side * (q.x / 100 - 0.5)
      const y = h * 0.5 + side * (q.y / 100 - 0.5)
      const pressure =
        (0.88 + 0.13 * Math.sin((i / n) * 11)) *
        Math.min(1, 0.4 + (i / n) * 8, 0.2 + (1 - i / n) * 14)
      wipe(x, y, pressure)
      i++
    }
    frame = i <= n ? requestAnimationFrame(step) : 0
  }
  step(start)
}
function point(e: PointerEvent) {
  const rect = fog.getBoundingClientRect()
  return {
    x: ((e.clientX - rect.left) * fog.width) / rect.width,
    y: ((e.clientY - rect.top) * fog.height) / rect.height,
    id: e.pointerId,
  }
}
function addPoint(p: ReturnType<typeof point>) {
  strokes[strokes.length - 1].push({
    x: (p.x - fog.width / 2) / side,
    y: (p.y - fog.height / 2) / side,
  })
  wipe(p.x, p.y)
  tip = p
}
fog.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  if (!side) return
  // A quick first touch must never interrupt the left half.
  if (frame) trace(false)
  fog.setPointerCapture(e.pointerId)
  strokes.push([])
  addPoint(point(e))
  clear.disabled = false
}
fog.onpointermove = (e) => {
  if (!tip || e.pointerId !== tip.id) return
  addPoint(point(e))
}
fog.onlostpointercapture = () => {
  tip = undefined
}
clear.onclick = () => {
  strokes.length = 0
  trace(false)
}
let grab = 0
close.onpointerdown = (e) => {
  grab = e.clientY
  close.setPointerCapture(e.pointerId)
}
close.onpointermove = (e) => {
  if (close.hasPointerCapture(e.pointerId) && e.clientY - grab > 46)
    glass.hidePopover()
}
close.onclick = () => glass.hidePopover()
scene.onload = prepare
window.addEventListener('resize', () => {
  if (!glass.matches(':popover-open')) return
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(prepare)
})
// Keep their drawing on the actual pane after leaving the close-up.
const imprint = document.createElement('canvas')
imprint.width = 0
function saveDrawing() {
  imprint.width = imprint.height = strokes.length ? 420 : 0
  if (!strokes.length) return
  const c = imprint.getContext('2d')!
  const size = side * 1.44
  c.drawImage(
    fog,
    (fog.width - size) / 2,
    (fog.height - size) / 2,
    size,
    size,
    0,
    0,
    420,
    420,
  )
  c.globalCompositeOperation = 'destination-in'
  const haze = c.createRadialGradient(210, 210, 105, 210, 210, 210)
  haze.addColorStop(0, '#000b')
  haze.addColorStop(0.5, '#0007')
  haze.addColorStop(1, '#0000')
  c.fillStyle = haze
  c.fillRect(0, 0, 420, 420)
}
export function drawFrost(ctx: CanvasRenderingContext2D, tall: boolean) {
  if (!imprint.width) return
  ctx.globalAlpha = 1
  if (tall) ctx.drawImage(imprint, 570, 905, 222, 222)
  else ctx.drawImage(imprint, 951, 415, 248, 248)
}
glass.ontoggle = () => {
  if (glass.matches(':popover-open')) return
  cancelAnimationFrame(frame)
  cancelAnimationFrame(resizeFrame)
  tip = undefined
  saveDrawing()
}
export function openFrost() {
  glass.showPopover()
  prepare()
}
