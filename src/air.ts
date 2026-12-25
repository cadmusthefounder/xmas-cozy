import { drawFrost } from './frost'
import { getBiscuit } from './biscuit'
import { controls } from './controls'
import { drawLetter, shootingStar } from './letter'
export const canvas = document.querySelector<HTMLCanvasElement>('#weather')!
const ctx = canvas.getContext('2d')!
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const flakes = Array.from({ length: 8 }, (_, i) =>
  Array.from({ length: 340 - i * 39 }, () => {
    const z = (i + Math.random()) / 8
    return {
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * 6.28,
      radius: 0.58 + z * z * 3.8,
      alpha: 0.15 + 0.47 * Math.sin(z * 3.15),
      speed: 18 + z * z * 120,
    }
  }),
)

function sprite(stops: string[]) {
  const image = document.createElement('canvas')
  image.width = image.height = 64
  const c = image.getContext('2d')!
  const fill = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  stops.forEach((s, i) => fill.addColorStop(i / (stops.length - 1), s))
  c.fillStyle = fill
  c.fillRect(0, 0, 64, 64)
  return image
}
const mist = sprite(['#b9d4ef', '#a8c8ea99', '#9abbe800'])
function weather(
  t: number,
  tall: boolean,
  fog: number,
  wind: number,
  rain: number,
) {
  const horizon = tall ? 920 : 459
  const left = tall ? 220 : 500
  const width = canvas.width - left
  ctx.save()
  if (fog > 0.001) {
    ctx.globalAlpha = fog * 0.34
    ctx.fillStyle = '#91aec9'
    ctx.fillRect(left, 0, width, canvas.height)
    for (let i = 0; i < 36; i++) {
      const x = left - 300 + ((i * 171 + t * (6 + wind * 18)) % (width + 600))
      const y = horizon - 56 + Math.sin(i * 2.41 + t * 0.13) * 94
      ctx.globalAlpha = fog * (0.13 + 0.09 * Math.sin(i * 3.62 + t * 0.26))
      ctx.drawImage(mist, x - 385, y - 105, 770, 210)
    }
  }
  if (rain > 0.001) {
    ctx.strokeStyle = '#cadfff'
    for (const group of flakes) {
      for (let i = 0; i < group.length * rain; i++) {
        const f = group[i],
          speed = 250 + f.speed * 5
        const y = (f.phase * 321 + t * speed) % (horizon * 1.6)
        const x = left + ((f.phase * 911 + t * speed * wind * 0.55) % width)
        const length = speed / 36
        ctx.globalAlpha = 0.12 + f.alpha * rain * 0.38
        ctx.lineWidth = f.radius * 0.46
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + length * wind * 0.55, y + length)
        ctx.stroke()
      }
    }
    // Small beads catch light on the exterior pane.
    for (let i = 0; i < rain * 138; i++) {
      const d = flakes[1][i]
      const x = left + ((d.phase * 192) % width)
      const y = (d.phase * 441 + t * d.speed * 0.23) % (horizon * 1.5)
      ctx.globalAlpha = 0.35
      ctx.fillStyle = '#122e4e'
      ctx.beginPath()
      ctx.ellipse(x, y, 2, 3.4, 0, 0, 7)
      ctx.fill()
      ctx.fillStyle = '#cee9ff'
      ctx.fillRect(x - 0.7, y + 1.3, 1.7, 1.5)
    }
  }
  ctx.restore()
}
const soft = sprite(['#f5faff', '#d8efffaa', '#ecf6ff00'])
const sharp = sprite(['#fff', '#fff', '#d4edffeb', '#d4edff00'])
const steam = sprite(['#fff6eb60', '#ffeede33', '#ffebde00'])
const glass = new Image()
export function resizeAir(tall: boolean, repaint: () => void) {
  canvas.width = tall ? 898 : 1672
  canvas.height = tall ? 1751 : 941
  glass.onload = repaint
  glass.src = 'media/' + (tall ? 'portrait' : 'cabin') + '-glass.webp'
}

function northernLights(tall: boolean, t: number, strength: number) {
  const start = tall ? 226 : 504
  const stop = canvas.width
  const horizon = tall ? 920 : 459
  const gradient = ctx.createLinearGradient(0, -1, 0, 0.2)
  gradient.addColorStop(0, '#6a5cff00')
  gradient.addColorStop(0.38, '#7f86ff40')
  gradient.addColorStop(0.64, '#32bcd466')
  gradient.addColorStop(0.79, '#4bffbba8')
  gradient.addColorStop(0.84, '#a5ffd5b8')
  gradient.addColorStop(0.92, '#2bebb51f')
  gradient.addColorStop(1, '#29dcb000')
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.fillStyle = gradient
  for (let layer = 0; layer < 2; layer++) {
    for (let x = start; x < stop; x += 2) {
      if (Math.abs(x - (tall ? 551 : 917)) < 2) continue
      const u = (x - start) / (stop - start)
      const a = 6 * u + t * 0.083 + layer * 2
      const fold =
        Math.sin(a + 1.12 * Math.sin(1.3 * a + t * 0.12)) +
        0.14 * Math.sin(4 * a - t * 0.29)
      const y = tall
        ? 538 - 150 * u + fold * 104 - layer * 126
        : 280 - 159 * u + fold * 51 - layer * 60
      const ray =
        0.7 +
        0.22 * Math.sin(a * 4) +
        0.07 * Math.cos(a * 73) +
        0.06 * Math.cos(x * 4)
      const h = (tall ? 365 : 175) * (0.63 + ray * 0.52)
      ctx.setTransform(1, 0, 16, h, x, y)
      ctx.globalAlpha =
        strength * ray * (layer ? 0.34 : 0.85) * Math.min(1, u * 10)
      ctx.fillRect(0, -1, 2.05, 1.2)
    }
  }
  ctx.resetTransform()
  for (let i = 0; i < 130; i++) {
    const x =
      start +
      (stop - start) *
        (0.48 + 0.26 * Math.sin(t * 0.14) + 0.18 * Math.sin(i * 37))
    const y = horizon + 5 + i * (tall ? 2.4 : 1.5)
    ctx.globalAlpha = strength * (0.018 + 0.014 * Math.sin(t + i * 23))
    ctx.drawImage(soft, x - 145, y, 290, 10 + Math.sin(t + i) * 4)
  }
  ctx.restore()
}

const stars = [
  [0, 70],
  [-44, 32],
  [-76, -5],
  [-80, -39],
  [-60, -64],
  [-27, -60],
  [1, -36],
  [26, -62],
  [54, -67],
  [79, -47],
  [83, -10],
  [58, 24],
  [0, 70],
]
function traceStars(tall: boolean, age: number) {
  const progress = Math.min(12, age * 4.6)
  const fade = Math.min(1, 8 - age, age * 5)
  ctx.save()
  ctx.translate(tall ? 671 : 1117, tall ? 555 : 247)
  ctx.globalCompositeOperation = 'lighter'
  ctx.shadowColor = '#ffdfa2'
  ctx.strokeStyle = '#ffe9c0'
  ctx.fillStyle = '#fff8e3'
  for (let i = 0; i <= progress; i++) {
    const [x, y] = stars[i]
    const [endX, endY] = stars[i + 1] || stars[0]
    const u = Math.min(1, progress - i)
    const tx = x + (endX - x) * u,
      ty = y + (endY - y) * u
    ctx.globalAlpha = fade * 0.52
    ctx.lineWidth = 1.35
    ctx.shadowBlur = 6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(tx, ty)
    ctx.stroke()
    const pulse = 1 + Math.sin(age * 4 + i * 5) * 0.24
    const size = (u < 1 ? 4 : 2.3) * pulse
    ctx.globalAlpha = fade
    ctx.shadowBlur = 10
    ctx.beginPath()
    ctx.arc(u < 1 ? tx : x, u < 1 ? ty : y, size, 0, Math.PI * 2)
    ctx.fill()
    if (i % 3 === 0 || u < 1) {
      const sx = u < 1 ? tx : x,
        sy = u < 1 ? ty : y
      ctx.beginPath()
      ctx.moveTo(sx - size * 2.7, sy)
      ctx.lineTo(sx + size * 2.7, sy)
      ctx.moveTo(sx, sy - size * 3.6)
      ctx.lineTo(sx, sy + size * 3.6)
      ctx.stroke()
    }
  }
  ctx.restore()
}

export function air(
  t: number,
  dt: number,
  snow: number,
  sky: number,
  choice: number,
  age: number,
  constellation: number,
  warmth: number,
) {
  const tall = portrait.matches
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.save()
  if (glass.complete && glass.naturalWidth) {
    if (sky > 0.005) northernLights(tall, t, sky)
    shootingStar(ctx, tall, age)
    if (constellation >= 0) traceStars(tall, constellation)
    weather(
      t,
      tall,
      controls.mist,
      controls.wind,
      controls.mode === 'rain' ? snow : 0,
    )
    if (controls.mode === 'snow' && snow > 0.005)
      flakes.forEach((layer, i) => {
        for (let j = 0; j < layer.length * snow; j++) {
          const f = layer[j]
          f.x =
            (f.x +
              ((f.speed * controls.wind * (1.8 + 0.9 * Math.sin(t * 0.85)) +
                8 * Math.sin(t * 0.63 + f.phase) +
                4) *
                dt) /
                width) %
            1
          f.y = (f.y + (f.speed * dt) / height) % 1
          const x = f.x * width,
            y = f.y * height
          if (Math.abs(x - (tall ? 551 : 917)) < 2) continue
          const r = f.radius
          ctx.globalAlpha = Math.min(1, snow + 0.45) * f.alpha
          ctx.drawImage(i > 4 ? soft : sharp, x - r, y - r, r * 2, r * 2.24)
        }
      })
    drawFrost(ctx, tall)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.globalAlpha = 1
    ctx.drawImage(glass, 0, 0, width, height)
  }
  ctx.restore()
  ctx.save()
  for (const [x, y] of tall
    ? [
        [452, 1335],
        [526, 1331],
      ]
    : [
        [739, 691],
        [825, 687],
      ]) {
    for (let i = 0; i < 34; i++) {
      const u = (t * 0.31 + i / 34) % 1
      const dx =
        11 * u * Math.sin(7 * u - t * 1.9 + x) +
        6 * Math.cos(15 * u - t * 2.7 + x)
      ctx.globalAlpha = 0.09 * Math.sin(u * Math.PI)
      const w = 11 + 40 * u
      ctx.drawImage(steam, x + dx - w / 2, y - u * 128 - 14, w, 32)
    }
  }
  ctx.restore()
  ctx.save()
  ctx.globalAlpha = 0.2 + 0.8 * warmth
  petals()
  ctx.restore()
  drawLetter(ctx, tall, warmth)
  const cookie = getBiscuit()
  if (cookie) {
    ctx.save()
    ctx.translate(tall ? 500 : 844, tall ? 1434 : 789)
    ctx.transform(1, 0.04, -0.36, 0.65, 0, 0)
    ctx.rotate(-0.22)
    ctx.shadowColor = '#240b05'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 3
    ctx.globalAlpha = 0.7 + 0.3 * warmth
    ctx.drawImage(cookie, -48, -48, 96, 96)
    ctx.restore()
  }
  if (choice >= 0) {
    ctx.save()
    ctx.translate(...((tall ? [526, 1334] : [831, 690]) as [number, number]))
    ctx.shadowColor = '#361502'
    ctx.shadowBlur = 3
    for (const [x, y, a] of [
      [-14, 1, 0.36],
      [0, -3, -0.12],
      [13, 0, -0.46],
      [-4, 4, 0.25],
    ]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      const shade = ctx.createLinearGradient(-4, -7, 3, 4)
      shade.addColorStop(0, choice ? '#9e5136' : '#fff3d8')
      shade.addColorStop(1, choice ? '#2d110b' : '#c28460')
      ctx.fillStyle = shade
      ctx.beginPath()
      ctx.roundRect(-6, -8, 12, 11, choice ? 1 : 4)
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }
}
function petals() {
  const positions = portrait.matches
    ? [
        [203, 1441, 0.4, 1],
        [228, 1464, -0.6, 0.72],
        [586, 1395, -0.4, 0.88],
        [179, 1461, -0.2, 0.8],
      ]
    : [
        [555, 789, 0.35, 1],
        [590, 806, -0.7, 0.72],
        [914, 741, -0.4, 0.9],
        [508, 797, -0.3, 0.8],
      ]
  for (const [x, y, angle, size] of positions) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size, size * 0.53)
    ctx.rotate(angle)
    const red = ctx.createLinearGradient(-16, -8, 10, 12)
    red.addColorStop(0, '#ff7552')
    red.addColorStop(0.28, '#ce2827')
    red.addColorStop(0.77, '#780b15')
    red.addColorStop(1, '#40090a')
    ctx.fillStyle = red
    ctx.shadowColor = '#2b0904dd'
    ctx.shadowBlur = 3
    ctx.shadowOffsetY = 3
    ctx.fill(
      new Path2D('M15 4 Q0 16 -12 9 Q-19 4 -14 -4 C-12 -17 -1 -15 5 -8 Z'),
    )
    ctx.restore()
  }
}
