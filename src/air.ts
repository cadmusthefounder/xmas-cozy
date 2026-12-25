import { drawLetter, shootingStar } from './letter'
export const canvas = document.querySelector<HTMLCanvasElement>('#weather')!
const ctx = canvas.getContext('2d')!
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const flakes = Array.from({ length: 8 }, (_, i) =>
  Array.from({ length: 205 - i * 25 }, () => {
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
const soft = sprite(['#f5faff', '#d8efffaa', '#ecf6ff00'])
const sharp = sprite(['#fff', '#fff', '#d4edffeb', '#d4edff00'])
const steam = sprite(['#fff6eb60', '#ffeede33', '#ffebde00'])
let glass: Path2D
export function resizeAir(tall: boolean) {
  canvas.width = tall ? 898 : 1672
  canvas.height = tall ? 1751 : 941
  glass = new Path2D(
    tall
      ? 'M227 256L898 98V1085L792 1085L761 1182L675 1183L662 1237L358 1227L386 1155L369 1072L338 1029L360 977L328 934L343 866L306 817L295 775L277 686L251 635L236 554H227Z'
      : 'M504 143L1672 0V479L1570 479L1470 512L1373 508L1341 592L1235 596L1222 675L611 651L658 584L649 491L596 474L638 413L622 339L575 313L570 247L553 173H504Z',
  )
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
      if (Math.abs(x - (tall ? 448 : 917)) < 2) continue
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

export function air(
  t: number,
  dt: number,
  snow: number,
  sky: number,
  choice: number,
  age: number,
  warmth: number,
) {
  const tall = portrait.matches
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.save()
  ctx.clip(glass)
  if (sky > 0.005) northernLights(tall, t, sky)
  shootingStar(ctx, tall, age)
  if (snow > 0.005)
    flakes.forEach((layer, i) => {
      for (const f of layer) {
        f.x =
          (f.x +
            ((f.speed * 0.19 + 9 * Math.sin(t * 0.63 + f.phase) + 4) * dt) /
              width) %
          1
        f.y = (f.y + (f.speed * dt) / height) % 1
        const x = f.x * width,
          y = f.y * height
        if (Math.abs(x - (tall ? 448 : 917)) < 2) continue
        const r = f.radius
        ctx.globalAlpha = snow * f.alpha
        ctx.drawImage(i > 4 ? soft : sharp, x - r, y - r, r * 2, r * 2.24)
      }
    })
  ctx.restore()
  ctx.save()
  for (const [x, y] of tall
    ? [
        [409, 1334],
        [489, 1329],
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
  petals()
  drawLetter(ctx, tall, warmth)
  if (choice >= 0) {
    ctx.save()
    ctx.translate(...((tall ? [491, 1331] : [831, 690]) as [number, number]))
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
        [353, 1441, 0.4, 1],
        [321, 1464, -0.6, 0.72],
        [545, 1399, -0.4, 0.88],
        [249, 1461, -0.2, 0.8],
      ]
    : [
        [682, 783, 0.35, 1],
        [696, 806, -0.7, 0.72],
        [894, 754, -0.4, 0.9],
        [572, 816, -0.3, 0.8],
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
