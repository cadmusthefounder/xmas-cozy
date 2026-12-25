import { createElement, Heart, Eraser, X } from 'lucide'

const glass = document.createElement('section')
glass.id = 'glass'
glass.popover = 'auto'
glass.setAttribute('role', 'dialog')
glass.setAttribute('aria-label', 'Draw on the window')
glass.innerHTML = `
  <img alt="The fjord at dusk" draggable="false">
  <canvas aria-label="Draw on the misted glass"></canvas>
  <button class="close" aria-label="Close window"></button>
  <div>
    <button aria-label="Draw heart"></button>
    <button aria-label="Clear drawing"></button>
  </div>`
document.body.append(glass)
const [close, heart, clear] = glass.querySelectorAll('button')
for (const [button, icon] of [
  [close, X],
  [heart, Heart],
  [clear, Eraser],
] as const) {
  button.append(
    createElement(icon, { 'aria-hidden': 'true', 'stroke-width': 1.6 }),
  )
  button.title = button.getAttribute('aria-label')!
}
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
function prepare() {
  const tall = glass.clientWidth < glass.clientHeight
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
  mist(blur)
  trace()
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
  clear.disabled = false
}
function trace() {
  reset()
  const w = fog.width,
    h = fog.height
  const side = Math.min(w * 0.64, h * 0.6)
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute(
    'd',
    'M56 94 C44 78 4 51 5 32 C6 6 31 3 47 27 C52 11 67 1 81 8 C114 24 78 65 48 95',
  )
  const n = Math.ceil((side * 3) / (radius * 0.28))
  const length = path.getTotalLength()
  const instant =
    reduced.matches || document.querySelector('#motion[aria-pressed=false]')
  const start = performance.now()
  let i = 0
  function step(now: number) {
    const p = instant ? 1 : Math.max(0, Math.min(1, (now - start) / 1450))
    while (i <= p * n) {
      const q = path.getPointAtLength((length * i) / n)
      const x = w * 0.5 + side * (q.x / 100 - 0.5)
      const y = h * 0.47 + side * (q.y / 100 - 0.5)
      const pressure =
        (0.88 + 0.13 * Math.sin((i / n) * 11)) *
        Math.min(1, 0.4 + (i / n) * 8, 0.2 + (1 - i / n) * 14)
      wipe(x, y, pressure)
      i++
    }
    if (i <= n) frame = requestAnimationFrame(step)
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
fog.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  cancelAnimationFrame(frame)
  fog.setPointerCapture(e.pointerId)
  tip = point(e)
  wipe(tip.x, tip.y)
}
fog.onpointermove = (e) => {
  if (!tip || e.pointerId !== tip.id) return
  const p = point(e)
  wipe(p.x, p.y)
  tip = p
}
fog.onlostpointercapture = () => {
  tip = undefined
}
clear.onclick = reset
heart.onclick = trace
close.onclick = () => glass.hidePopover()
scene.onload = prepare
window.addEventListener('resize', () => {
  if (!glass.matches(':popover-open')) return
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(prepare)
})
glass.ontoggle = () => {
  if (glass.matches(':popover-open')) return
  cancelAnimationFrame(frame)
  cancelAnimationFrame(resizeFrame)
  tip = undefined
}
export function openFrost() {
  glass.showPopover()
  prepare()
}
