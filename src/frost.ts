import { focusGlass, leaveGlass, paneRect, scenePoint } from './tour'
import { createElement, Eraser } from 'lucide'

const glass = document.createElement('section')
glass.id = 'glass'
glass.popover = 'auto'
glass.setAttribute('role', 'dialog')
glass.setAttribute('aria-label', 'Draw on the window')
glass.innerHTML = `
  <button class="close" aria-label="Tap to step back or drag to draw on the glass"></button>
  <button class="erase" aria-label="Erase my drawing"></button>`
document.body.append(glass)
const [surface, clear] = glass.querySelectorAll('button')
clear.append(
  createElement(Eraser, { 'aria-hidden': 'true', 'stroke-width': 1.6 }),
)
clear.title = 'Erase my drawing'
const portrait = matchMedia('(max-aspect-ratio:1/1)')
// Keep a full-resolution patch on the glass so the grain stays sharp on zoom.
// Only the transparent hit area and the eraser sit above the zooming room.
const fog = document.createElement('canvas')
fog.width = fog.height = 768
const ctx = fog.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const radius = 25,
  side = 483
let frame = 0,
  started = false
fog.id = 'condensation'
fog.setAttribute('aria-hidden', 'true')
fog.hidden = true
document.getElementById('weather')!.after(fog)
function place() {
  const { x, y, width, height, size } = paneRect(portrait.matches)
  Object.assign(fog.style, {
    left: ((x - size / 2) * 100) / width + '%',
    top: ((y - size / 2) * 100) / height + '%',
    width: (size * 100) / width + '%',
    height: (size * 100) / height + '%',
  })
}
portrait.addEventListener('change', place)

type Point = { x: number; y: number }
let tip: Point | undefined
let drew = false
let down: { x: number; y: number; id: number; point: Point } | undefined
const frost = document.createElement('canvas')
function mist() {
  const w = (frost.width = fog.width),
    h = (frost.height = fog.height)
  const c = frost.getContext('2d')!
  c.fillStyle = '#839db6'
  c.fillRect(0, 0, w, h)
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
  c.globalAlpha = 1
  tile.width = w
  tile.height = h
  const edge = grain.createRadialGradient(
    w / 2,
    h / 2,
    w * 0.22,
    w / 2,
    h / 2,
    w * 0.5,
  )
  edge.addColorStop(0, '#000e')
  edge.addColorStop(0.42, '#000c')
  edge.addColorStop(0.8, '#0003')
  edge.addColorStop(1, '#0000')
  grain.fillStyle = edge
  // A breath on cold glass leaves an uneven, slightly scalloped edge.
  for (let y = 0; y < h; y++) {
    const skew =
      Math.sin(y * 0.035) * 6 +
      Math.cos(y * 0.014) * 13 +
      Math.sin(y * 0.098) * 2
    grain.setTransform(1, 0, 0, 1, skew, 0)
    grain.fillRect(-24, y, w + 48, 1)
  }
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(tile, 0, 0)
}

function reset() {
  cancelAnimationFrame(frame)
  tip = undefined
  ctx.globalCompositeOperation = 'copy'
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
  const p = scenePoint(e.clientX, e.clientY)
  const rect = paneRect(portrait.matches)
  return {
    x: ((p.x * rect.width - rect.x) / rect.size + 0.5) * fog.width,
    y: ((p.y * rect.height - rect.y) / rect.size + 0.5) * fog.height,
  }
}
function touch(p: Point) {
  wipe(p.x, p.y)
  tip = p
}
surface.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  drew = false
  surface.setPointerCapture(e.pointerId)
  down = { x: e.clientX, y: e.clientY, id: e.pointerId, point: point(e) }
}
surface.onpointermove = (e) => {
  if (!down || down.id !== e.pointerId) return
  if (!tip) {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) return
    if (frame) trace(false)
    drew = true
    touch(down.point)
  }
  touch(point(e))
  clear.disabled = false
}
surface.onpointerup = (e) => {
  if (!down || down.id !== e.pointerId) return
  down = tip = undefined
}
surface.onlostpointercapture = () => {
  down = tip = undefined
}
// Wait for the click so a touch cannot fall through to the window and reopen it.
surface.onclick = (e) => {
  if (!drew || !e.detail) glass.hidePopover()
}
clear.onclick = () => trace(false)
glass.ontoggle = () => {
  if (glass.matches(':popover-open')) return
  cancelAnimationFrame(frame)
  down = tip = undefined
  fog.hidden = clear.disabled
  fog.style.opacity = '.78'
  leaveGlass()
}
export function openFrost() {
  place()
  fog.hidden = false
  fog.style.opacity = '1'
  if (!started) {
    mist()
    started = true
    clear.disabled = true
  }
  glass.showPopover()
  focusGlass()
  if (clear.disabled) trace(true)
}
