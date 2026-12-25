import { createElement, X } from 'lucide'

const globe = document.createElement('section')
globe.id = 'globe'
globe.popover = 'auto'
globe.setAttribute('role', 'dialog')
globe.setAttribute('aria-label', 'Snow globe')
globe.innerHTML = `
  <button class="shake" aria-label="Shake the snow globe" autofocus>
    <img alt="Two snowmen sharing a scarf outside a cabin" draggable="false">
    <canvas width="960" height="960" aria-hidden="true"></canvas>
  </button>
  <button class="close" aria-label="Close snow globe"></button>`
document.body.append(globe)
const [toy, close] = globe.querySelectorAll('button')
close.append(createElement(X, { 'aria-hidden': 'true', 'stroke-width': 1.5 }))
close.onclick = () => globe.hidePopover()
const image = globe.querySelector('img')!
const pen = globe.querySelector('canvas')!.getContext('2d')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const motion = document.getElementById('motion')!
const still = () =>
  reduced.matches || motion.getAttribute('aria-pressed') === 'false'

// In units of the glass sphere's radius. Each flake settles at a different
// depth in the foreground snow. Swirling water decays faster than the fall.
const snow = Array.from({ length: 420 }, () => {
  const z = Math.random()
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    z,
    radius: 0.78 + 0.18 * Math.random(),
    phase: Math.random() * Math.PI * 2,
    size: 0.002 + z * z * 0.008,
    floor: 0.49 + z * 0.31,
    fall: 0.09 + z * 0.18,
  }
})
let frame = 0
let last = 0
let age = 0
let spin = 0

function draw(now: number) {
  frame = 0
  const dt = Math.min((now - last) / 1000, 0.04)
  last = now
  age += dt
  const eddy = spin * Math.exp(-age * 1.4)
  pen.setTransform(1, 0, 0, 1, 0, 0)
  pen.clearRect(0, 0, 960, 960)
  pen.setTransform(379, 0, 0, 379, 480, 403)
  pen.fillStyle = '#fffdf4'
  const drag = Math.exp(-dt * 3.4)
  for (const f of snow) {
    const wave = Math.sin(age * 2.5 + f.phase)
    f.vx = f.vx * drag + (wave * 0.065 - f.y * eddy) * (1 - drag)
    f.vy = f.vy * drag + (f.fall + f.x * eddy) * (1 - drag)
    f.x += f.vx * dt
    f.y = Math.min(f.floor, f.y + f.vy * dt)
    // Deflect against the inside of the glass, keeping tangential velocity.
    const r = Math.hypot(f.x, f.y)
    if (r > f.radius) {
      const nx = f.x / r,
        ny = f.y / r
      const outward = Math.max(0, f.vx * nx + f.vy * ny)
      f.x = nx * f.radius
      f.y = ny * f.radius
      f.vx -= 1.5 * outward * nx
      f.vy -= 1.5 * outward * ny
    }
    const opacity = Math.min(1, (f.floor - f.y) * 14)
    if (opacity <= 0) continue
    pen.globalAlpha = (0.55 + 0.23 * wave + f.z * 0.2) * opacity
    pen.beginPath()
    pen.arc(f.x, f.y, f.size, 0, Math.PI * 2)
    pen.fill()
  }
  if (age < 18 && !still()) frame = requestAnimationFrame(draw)
}
function shake(direction = 1, opening = false) {
  cancelAnimationFrame(frame)
  toy.getAnimations().forEach((a) => a.cancel())
  const gentle = opening || still()
  for (const f of snow) {
    if (gentle) {
      f.y = Math.random() * 1.47 - 0.91
      f.x = (Math.random() * 2 - 1) * Math.sqrt(0.88 - f.y * f.y)
    }
    f.vx = gentle ? 0 : (Math.random() - 0.5) * 3 + direction * 0.6
    f.vy = gentle ? 0 : -1.3 - Math.random() * 4.6
  }
  spin = gentle ? 0.42 : direction * 3.8
  age = 0
  last = performance.now()
  draw(last)
  if (!gentle)
    toy.animate(
      [0, -5, 4, -2, 0.7, 0].map((a) => ({
        transform: 'rotate(' + a * direction + 'deg)',
      })),
      { duration: 480, easing: 'ease-out' },
    )
}
let startX = 0
toy.onpointerdown = (e) => {
  startX = e.clientX
  toy.setPointerCapture(e.pointerId)
}
toy.onpointerup = (e) => {
  if (e.isPrimary && e.button === 0) shake(e.clientX < startX ? -1 : 1)
}
toy.onclick = (e) => {
  if (!e.detail) shake()
}

globe.ontoggle = () => {
  if (!globe.matches(':popover-open')) cancelAnimationFrame(frame)
  else if (image.complete && image.naturalWidth) shake(1, true)
}
image.onload = () => {
  if (globe.matches(':popover-open')) shake(1, true)
}

export function openGlobe() {
  if (!image.src) image.src = 'media/globe.webp'
  globe.showPopover()
}
