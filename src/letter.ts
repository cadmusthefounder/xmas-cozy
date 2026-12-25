// Draw at twice the plate resolution, once. Each tabletop has a different
// vanishing point, so the paper corners are projected separately.
function makeEnvelope() {
  const paper = document.createElement('canvas')
  paper.width = 380
  paper.height = 212
  const c = paper.getContext('2d')!
  c.scale(2, 2)
  c.translate(15, 12)
  c.lineWidth = 0.85
  function shape(d: string, color: string, shade: number) {
    c.save()
    c.fillStyle = color
    c.shadowColor = '#331302bd'
    c.shadowOffsetY = shade
    c.shadowBlur = shade * 1.6
    c.fill(new Path2D(d))
    c.restore()
  }
  const light = c.createLinearGradient(0, 0, 142, 90)
  light.addColorStop(0, '#ffdea0')
  light.addColorStop(1, '#bc845a')
  shape('M0 0H160V88H0Z', '#d39861', 5)
  shape('M0 87L77 31Q80 29 83 31L160 87Z', '#f0bd83', 1.8)
  shape('M0 0H160L85 52Q80 55 75 52Z', '#ffe1b0', 3)
  c.globalAlpha = 0.48
  c.fillStyle = light
  c.fillRect(0, 0, 160, 88)
  for (let i = 0; i < 4200; i++) {
    c.fillStyle = i % 2 ? '#632c0824' : '#fffada46'
    c.fillRect(Math.random() * 159, Math.random() * 87, 0.9, 0.6)
  }
  c.globalAlpha = 1
  // A fir sprig tucked into the wax.
  c.translate(80, 48)
  c.rotate(-0.49)
  c.strokeStyle = '#53402a'
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(51, 0)
  c.stroke()
  for (let i = 0; i < 39; i++) {
    const x = i + 2,
      side = i % 2 ? 1 : -1
    c.strokeStyle = ['#464a25', '#2d371d', '#7a652e'][i % 3]
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(
      x + 9 + Math.random() * 4,
      side * (3 + Math.random() * 7) * (1 - x / 54),
    )
    c.stroke()
  }
  shape(
    'M-13 0Q-14-10 -5-12Q1-16 8-10Q15-7 13 3Q13 12 3 13Q-4 14-10 10Q-16 7-13 0',
    '#7d1711',
    4,
  )
  const wax = c.createRadialGradient(-7, -8, 0, 0, 0, 13)
  wax.addColorStop(0, '#fa7543')
  wax.addColorStop(0.38, '#c52c16')
  wax.addColorStop(1, '#630f0a')
  c.fillStyle = wax
  c.beginPath()
  c.arc(0, 0, 12, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#ea613d'
  c.beginPath()
  c.arc(0, 0, 9, 0, Math.PI * 2)
  c.stroke()
  c.rotate(0.49)
  c.stroke(new Path2D('M0 6V-6M-4 0L0-5 4 0M-5 4L0-2 5 4'))
  return paper
}
const envelope = makeEnvelope()
export function drawLetter(
  ctx: CanvasRenderingContext2D,
  tall: boolean,
  warmth: number,
) {
  ctx.save()
  if (tall) ctx.setTransform(0.96, 0.04, -0.44, 0.68, 386, 1417)
  else ctx.setTransform(0.85, 0.045, -0.63, 0.51, 762, 769)
  ctx.globalAlpha = 0.74 + 0.26 * warmth
  ctx.drawImage(envelope, -15, -12, 190, 106)
  ctx.restore()
}

export function shootingStar(
  ctx: CanvasRenderingContext2D,
  tall: boolean,
  age: number,
) {
  if (age < 0 || age > 3.8) return
  // Both endpoints are expressed in scene pixels, inside the glass mask.
  const rect = ctx.canvas.getBoundingClientRect()
  const top = Math.max(0, (-rect.top * ctx.canvas.height) / rect.height)
  const startX = tall ? 818 : 1370
  const startY = Math.max(top + 34, tall ? 222 : 72)
  const endX = tall ? 356 : 680
  const endY = Math.max(startY + 72, tall ? 556 : 272)
  const duration = 1.38
  const u = Math.min(1, age / duration)
  const x = startX + (endX - startX) * u,
    y = startY + (endY - startY) * u
  const length = Math.hypot(x - startX, y - startY)
  if (length < 1) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(x, y)
  ctx.rotate(Math.atan2(startY - y, startX - x))
  const fade =
    Math.min(1, age * 6) * Math.exp(-Math.max(0, age - duration) * 2.3)
  const tail = Math.min(length, 395)
  const streak = ctx.createLinearGradient(0, 0, tail, 0)
  streak.addColorStop(0, '#fff5d4')
  streak.addColorStop(0.34, '#c9ebff78')
  streak.addColorStop(1, '#a6d2ff00')
  ctx.fillStyle = streak
  for (const [size, alpha] of [
    [9, 0.055],
    [4, 0.16],
    [1.55, 0.85],
  ]) {
    ctx.globalAlpha = fade * alpha
    ctx.beginPath()
    ctx.moveTo(0, -size)
    ctx.lineTo(tail, 0)
    ctx.lineTo(0, size)
    ctx.fill()
  }
  const head = ctx.createRadialGradient(0, 0, 0, 0, 0, 33)
  head.addColorStop(0, '#fffbe5')
  head.addColorStop(0.09, '#fff1c8e8')
  head.addColorStop(0.3, '#ffcd8650')
  head.addColorStop(1, '#ffcf8700')
  ctx.globalAlpha = fade
  ctx.fillStyle = head
  ctx.fillRect(-33, -33, 66, 66)
  ctx.fillStyle = '#fff8db'
  for (let i = 1; i <= 55; i++) {
    const distance = (i * 37) % 338
    if (distance > length) continue
    ctx.globalAlpha =
      fade * (1 - distance / 340) * (0.46 + 0.42 * Math.sin(i * 31 + age * 10))
    const size = 1 + (i % 3) * 0.5
    ctx.fillRect(
      distance,
      Math.sin(i * 7) * distance * 0.036 * (1 + age * 0.18),
      size,
      size,
    )
  }
  ctx.restore()
}
