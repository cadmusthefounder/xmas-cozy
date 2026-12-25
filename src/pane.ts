import { CanvasTexture, SRGBColorSpace } from 'three/webgpu'
import { controls } from './controls'

// A small texture for the second window beside the bed. Coordinates match
// the last 410 pixels of the equirectangular room, starting at row 815.
const pane = document.createElement('canvas')
pane.width = 410
pane.height = 350
const ctx = pane.getContext('2d')!
export const weatherMap = new CanvasTexture(pane)
weatherMap.colorSpace = SRGBColorSpace
weatherMap.generateMipmaps = false
const drops = Array.from({ length: 190 }, () => ({
  x: Math.random() * 240,
  y: Math.random() * 250,
  depth: Math.random(),
}))
export function sideWeather(t: number, sky: number) {
  ctx.clearRect(0, 0, 410, 350)
  if (sky > 0.01) {
    const ribbon = ctx.createLinearGradient(0, -55, 0, 30)
    ribbon.addColorStop(0, '#776cff00')
    ribbon.addColorStop(0.54, '#54b3ed78')
    ribbon.addColorStop(0.68, '#62ffbfba')
    ribbon.addColorStop(1, '#00cba000')
    ctx.fillStyle = ribbon
    for (let x = 120; x < 350; x++) {
      ctx.setTransform(
        1,
        0,
        0.25,
        1,
        x,
        134 +
          25 * Math.sin(x * 0.044 + t * 0.22) +
          13 * Math.sin(x * 0.07 - t * 0.14),
      )
      ctx.globalAlpha = sky * (0.56 + 0.14 * Math.sin(x * 7))
      ctx.fillRect(0, -55, 1.1, 85)
    }
    ctx.resetTransform()
  }
  ctx.fillStyle = '#9cb5cf'
  ctx.globalAlpha = controls.mist * 0.69
  ctx.fillRect(0, 0, 410, 350)
  const rain = controls.mode === 'rain'
  if (controls.mode !== 'clear') {
    ctx.fillStyle = ctx.strokeStyle = '#eff7ff'
    for (let i = 0; i < drops.length * controls.amount; i++) {
      const d = drops[i],
        speed = 21 + d.depth * d.depth * 68
      const x =
        120 + ((d.x + speed * t * controls.wind + Math.sin(d.y + t) * 4) % 240)
      const y = (d.y + speed * t * (rain ? 5 : 1)) % 260
      ctx.globalAlpha = (0.26 + 0.46 * d.depth) * (rain ? 0.53 : 1)
      if (rain) {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + controls.wind * 3, y + speed * 0.15)
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.arc(x, y, 0.55 + d.depth, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  weatherMap.needsUpdate = true
}
