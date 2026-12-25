import { PerspectiveCamera, Vector3 } from 'three/webgpu'
import { objects } from './objects'

const room = document.querySelector<HTMLElement>('#room')!
const layer = document.querySelector<SVGSVGElement>('#hints')!
const explore = document.querySelector<HTMLButtonElement>('#explore')!
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const svg = 'http://www.w3.org/2000/svg'

// Every label is drawn in the same overlay. Anchors are in photo pixels, with
// label offsets in screen pixels so the handwriting stays legible as you zoom.
function label(spot: HTMLElement, text: string) {
  const group = document.createElementNS(svg, 'g')
  const line = document.createElementNS(svg, 'path')
  const caption = document.createElementNS(svg, 'text')
  caption.textContent = text
  group.append(line, caption)
  layer.append(group)
  group.dataset.for = spot.id
  const highlight = (value: boolean) => group.classList.toggle('active', value)
  spot.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) highlight(true)
  })
  spot.addEventListener('pointerleave', () => highlight(false))
  spot.addEventListener('focus', () =>
    highlight(spot.matches(':focus-visible')),
  )
  spot.addEventListener('blur', () => highlight(false))
  return { line, caption, group, spot, half: 0 }
}
const anchors = [
  ['sky', 'Northern lights', [637, 702, 10, -52], [1120, 265, -72, -46]],
  ['tree', 'Tree lights', [317, 918, 79, -46], [550, 365, 94, -46]],
  ['fire', 'Fireplace', [98, 1162, 65, 37], [171, 616, -31, -62]],
  ['mantel', 'Mantel', [147, 804, 48, -62], [240, 290, -25, -58]],
  ['candles', 'Candles', [321, 1398, -74, 34], [621, 737, 58, -60]],
  ['cups', 'Cocoa', [527, 1341, 76, -55], [838, 692, 76, -49]],
  ['stocking', 'Stocking', [214, 1022, -57, -36], [371, 489, 82, 22]],
  ['frost', 'Finish the heart', [637, 972, 49, -36], [992, 557, 102, -25]],
  ['star', 'Make a wish', [833, 336, -103, 14], [1446, 199, -110, 23]],
  ['gift', 'Present', [403, 1265, 31, -68], [520, 693, -67, 68]],
  ['letter', 'Open letter', [348, 1454, 33, 59], [705, 799, 50, 64]],
  ['cookies', 'Ice a cookie', [505, 1437, 99, 16], [847, 792, 117, -32]],
] as const
const front = anchors.map(([id, text, phone, wide]) => ({
  ...label(document.getElementById(id)!, text),
  phone,
  wide,
}))
const around = objects.map(({ button, point }) => ({
  ...label(button, button.dataset.name!),
  point,
}))
const labels = [...front, ...around]
let camera: PerspectiveCamera | undefined
const ray = new Vector3()
function measure() {
  for (const item of labels)
    item.half = item.caption.getComputedTextLength() / 2 + 7
  placeHints()
}
export function placeHints(view = camera) {
  camera = view
  const tall = portrait.matches
  const width = tall ? 898 : 1672,
    height = tall ? 1751 : 941
  const rect = view ? null : room.getBoundingClientRect()
  const bottom = innerHeight - (tall ? innerHeight * 0.05 + 58 : 23)
  const compact = !tall && innerHeight <= 500
  const placed: { x: number; y: number; half: number }[] = []
  function place(item: ReturnType<typeof label>, dx: number, dy: number) {
    const { group, line, caption, half, spot } = item
    if (view) ray.project(view)
    const x = view
      ? ((ray.x + 1) * innerWidth) / 2
      : rect!.left + (ray.x * rect!.width) / width
    const y = view
      ? ((1 - ray.y) * innerHeight) / 2
      : rect!.top + (ray.y * rect!.height) / height
    const visible =
      !spot.hidden &&
      ray.z < 1 &&
      ray.z >= 0 &&
      x > 0 &&
      x < innerWidth &&
      y > 0 &&
      y < innerHeight
    group.style.visibility = visible ? '' : 'hidden'
    if (!visible) {
      group.classList.remove('active')
      return
    }
    const tx = Math.max(half, Math.min(innerWidth - half, x + dx))
    const edge =
      compact && tx + half > innerWidth - 360 ? innerHeight - 73 : bottom
    const target = Math.min(edge, Math.max(20, y + dy))
    let ty = target
    for (const offset of [0, -26, 26, -52, 52, -78, 78]) {
      const at = target + offset
      if (at < 20 || at > edge) continue
      if (
        placed.some(
          (p) => Math.abs(p.y - at) < 23 && Math.abs(p.x - tx) < p.half + half,
        )
      )
        continue
      ty = at
      break
    }
    placed.push({ x: tx, y: ty, half })
    caption.setAttribute('x', String(tx))
    caption.setAttribute('y', String(ty))
    const right = Math.sign(tx - x)
    const across = Math.abs(tx - x) > half + 22 && Math.abs(y - ty) < 38
    const endX = across ? tx - right * (half - 1) : tx - right * 6
    const endY = across ? ty : ty + (ty > y ? -13 : 13)
    line.setAttribute(
      'd',
      `M${x + right * 5} ${y + Math.sign(ty - y) * 5} Q${(x + endX) / 2} ${endY + 6} ${endX} ${endY}`,
    )
  }
  for (const item of front) {
    const [px, py, dx, dy] = tall ? item.phone : item.wide
    if (view)
      ray.set(-(tall ? 630 : 690), height / 2 - py, width / 2 - px).normalize()
    else ray.set(px, py, 0)
    place(item, dx, dy)
  }
  if (view)
    for (const item of around) {
      ray.copy(item.point[tall ? 0 : 1])
      const id = item.spot.id
      if (id === 'cat') {
        const focus = (innerHeight * view.projectionMatrix.elements[5]) / 2
        ray.y += 0.14
        ray.normalize()
        place(
          item,
          -Math.min(120, focus * 0.18),
          -Math.min(132, focus * 0.14 + 29),
        )
        continue
      }
      place(
        item,
        id === 'frame' ? 38 : id === 'side-window' ? 18 : -19,
        ['frame', 'deal', 'kettle'].includes(id) ? 55 : -52,
      )
    }
}
export function clearHover() {
  for (const { group } of labels) group.classList.remove('active')
}
explore.onclick = () => {
  const show = layer.classList.toggle('all')
  explore.setAttribute('aria-pressed', String(show))
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !document.querySelector(':popover-open')) {
    layer.classList.remove('all')
    explore.setAttribute('aria-pressed', 'false')
  }
})
measure()
document.fonts.ready.then(measure)
window.addEventListener('resize', measure)
