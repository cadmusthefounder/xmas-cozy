import { CanvasTexture, SRGBColorSpace } from 'three/webgpu'
import { X, createElement } from 'lucide'

// Draw the backs once, then use the same print on the duvet and in the hand.
function print(crimson: boolean) {
  const card = document.createElement('canvas')
  card.width = 600
  card.height = 900
  const ctx = card.getContext('2d')!
  const paper = '#fdeace',
    gold = '#edc68a'
  const ink = crimson ? '#842331' : '#18394c'
  ctx.translate(300, 450)
  function frame(inset: number, radius: number) {
    ctx.beginPath()
    ctx.roundRect(
      inset - 300,
      inset - 450,
      600 - inset * 2,
      900 - inset * 2,
      radius,
    )
  }
  frame(0, 34)
  ctx.fillStyle = paper
  ctx.fill()
  ctx.clip()
  frame(15, 23)
  ctx.fillStyle = ink
  ctx.fill()
  ctx.strokeStyle = gold
  ctx.fillStyle = gold
  ctx.lineWidth = 3
  frame(34, 12)
  ctx.stroke()
  ctx.lineWidth = 1.5
  frame(43, 9)
  ctx.stroke()
  function star(x: number, y: number, r: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r, r)
    ctx.fill(
      new Path2D(
        'M0 -1Q.08 -.06 .73 0Q.08 .06 0 1Q-.08 .06 -.73 0Q-.08 -.06 0 -1',
      ),
    )
    ctx.restore()
  }
  for (let row = -8; row <= 8; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = col * 53 + (row % 2) * 25,
        y = row * 45
      if (
        x * x + y * y < 211 ** 2 ||
        Math.abs(x) > 215 ||
        (Math.abs(y) > 330 && Math.abs(x) > 163)
      )
        continue
      star(x, y, (row + col) % 2 === 0 ? 11 : 6)
    }
  }
  for (let i = 0; i < 2; i++) {
    for (const side of [-1, 1]) {
      ctx.save()
      ctx.scale(side, 1)
      ctx.translate(190, 340)
      ctx.lineWidth = 3
      ctx.stroke(
        new Path2D(
          'M-130 43Q42 47 44 -117M-114 29Q26 27 30 -116M-52 35Q32 16 32 -45',
        ),
      )
      for (let j = 0; j < 7; j++) {
        ctx.save()
        ctx.translate(-85 + j * 14, 38 - j * j * 1.14)
        ctx.rotate(-0.19 * j)
        ctx.fill(
          new Path2D(
            'M0 0Q-18 -3 -19 -22Q-5 -20 0 0M0 0Q-13 15 -15 11Q-11 1 0 0',
          ),
        )
        ctx.restore()
      }
      star(34, 30, 25)
      ctx.restore()
    }
    star(0, 366, 32)
    ctx.rotate(Math.PI)
  }
  for (const radius of [140, 149, 195]) {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.lineWidth = radius === 149 ? 4 : 1.4
    ctx.stroke()
  }
  for (let i = 0; i < 32; i++) {
    ctx.rotate(Math.PI / 16)
    star(0, 172, i % 4 === 0 ? 20 : 10)
    ctx.beginPath()
    ctx.arc(16.8, 171, 2, 0, 7)
    ctx.fill()
  }
  for (const y of [-233, 233]) star(0, y, 26)
  ctx.fillStyle = paper
  if (crimson) {
    ctx.fill(
      new Path2D(
        'M0 94C-5 71 -104 16 -96 -40C-92 -88 -29 -102 0 -47C29 -102 92 -88 96 -40C104 16 5 71 0 94Z',
      ),
    )
    ctx.fillStyle = ink
    star(-46, -40, 24)
  } else {
    ctx.fill(new Path2D('M16 -92A94 94 0 1 0 85 46A93 93 0 0 1 16 -92Z'))
    star(56, -32, 44)
    star(12, -12, 15)
    star(29, -68, 12)
  }
  const pixels = ctx.getImageData(0, 0, 600, 900)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 22
    for (let j = 0; j < 3; j++) pixels.data[i + j] += grain
  }
  ctx.putImageData(pixels, 0, 0)
  return card
}

const backs = [print(false), print(true)]
const patch = document.createElement('canvas')
patch.width = 640
patch.height = 400
const c = patch.getContext('2d')!
// Keep the pair centred on the duvet independently of their reading size.
c.scale(4, 4)
c.translate(80, 50)
c.scale(0.56, 0.56)
c.translate(-80, -50)
for (const [i, card] of backs.entries()) {
  c.save()
  c.translate(i ? 103 : 59, i ? 51 : 47)
  c.transform(1, -0.1, -0.25, 0.56, 0, 0)
  c.rotate(i ? 0.33 : -0.21)
  c.shadowColor = '#1c0705ec'
  c.shadowOffsetY = 5
  c.shadowBlur = 8
  c.drawImage(card, -32, -48, 64, 96)
  c.restore()
}
export const cardMap = new CanvasTexture(patch)
cardMap.colorSpace = SRGBColorSpace

const game = document.createElement('section')
game.popover = 'auto'
game.id = 'cards'
game.setAttribute('aria-label', 'Pick a card')
game.setAttribute('role', 'dialog')
game.innerHTML = '<button class="close" aria-label="Close cards"></button>'
const close = game.querySelector('button')!
close.append(createElement(X, { 'stroke-width': 1.6, 'aria-hidden': 'true' }))
close.onclick = () => game.hidePopover()
const questions = [
  'If whatever happened in this cabin stayed in this cabin, what would you do?',
  'What’s one thing you’ve always wanted to try in bed?',
]
const hands = backs.map((card, i) => {
  const button = document.createElement('button')
  const face = document.createElement('span')
  face.textContent = questions[i]
  button.append(card, face)
  const flip = (open: boolean) => {
    button.setAttribute(
      'aria-label',
      open ? questions[i] : i ? 'Heart card' : 'Moon card',
    )
    button.setAttribute('aria-pressed', String(open))
    face.setAttribute('aria-hidden', String(!open))
  }
  flip(false)
  button.onclick = () => flip(button.getAttribute('aria-pressed') !== 'true')
  game.append(button)
  return flip
})
document.body.append(game)
export function openCards() {
  for (const flip of hands) flip(false)
  game.showPopover()
}
