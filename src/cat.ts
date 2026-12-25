import { CanvasTexture, SRGBColorSpace } from 'three/webgpu'

// Only the inside of the house moves. Keep the roof, floor shadow and
// frame completely still so the house never wobbles against the floorboards.
const tile = document.createElement('canvas')
tile.width = 520
tile.height = 470
const ctx = tile.getContext('2d')!
ctx.translate(20, 10)
const base = new Image()
const video = document.createElement('video')
video.id = 'juniper'
video.hidden = true
video.playsInline = video.muted = video.loop = true
video.preload = 'none'
document.body.append(video)
export const catMap = new CanvasTexture(tile)
catMap.colorSpace = SRGBColorSpace
let visible = false
let redraw = () => {}
const inside = new Path2D('M103 195 L240 102 376 194 376 403 104 403Z')

export function loadCat(render: () => void) {
  redraw = render
  base.onload = () => {
    ctx.save()
    ctx.translate(229, 407)
    ctx.scale(1, 0.15)
    const shadow = ctx.createRadialGradient(0, 0, 10, 0, 0, 242)
    shadow.addColorStop(0, '#120705fa')
    shadow.addColorStop(0.62, '#180804e0')
    shadow.addColorStop(1, '#10030200')
    ctx.fillStyle = shadow
    ctx.fillRect(-242, -242, 484, 484)
    ctx.restore()
    ctx.save()
    ctx.clip(
      new Path2D(
        'M34 184 L241 39 447 183 439 192 411 189 409 406 72 406 70 191 42 193 Z',
      ),
    )
    ctx.drawImage(base, 0, 0)
    ctx.restore()
    catMap.needsUpdate = true
    redraw()
  }
  base.src = 'media/juniper.jpg'
  video.src = 'media/juniper.mp4'
}

function drawCat() {
  if (!visible || video.readyState < 2) return
  ctx.save()
  ctx.clip(inside)
  ctx.drawImage(video, 0, 0)
  ctx.restore()
  catMap.needsUpdate = true
  redraw()
}
if (video.requestVideoFrameCallback) {
  const next = () => {
    drawCat()
    video.requestVideoFrameCallback(next)
  }
  video.requestVideoFrameCallback(next)
} else video.ontimeupdate = drawCat

export function syncCat() {
  if (
    visible &&
    !document.hidden &&
    document.getElementById('motion')!.getAttribute('aria-pressed') === 'true'
  )
    video.play().catch(() => {})
  else video.pause()
}
export function seeCat(inView: boolean) {
  if (inView === visible) return
  visible = inView
  syncCat()
}
