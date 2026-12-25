const room = document.querySelector<HTMLElement>('#room')!
const layer = document.querySelector<SVGSVGElement>('#hints')!
const explore = document.querySelector<HTMLButtonElement>('#explore')!
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const svg = 'http://www.w3.org/2000/svg'
// Anchor in photo pixels, offset in screen pixels so labels remain legible.
const objects = [
  ['sky', 'Northern lights', [637, 632, 10, -53], [1120, 265, 72, -46]],
  ['tree', 'Tree lights', [317, 918, 79, -46], [550, 365, 94, -46]],
  ['fire', 'Fireplace', [98, 1162, 65, -42], [171, 616, -31, -62]],
  ['mantel', 'Mantel', [147, 804, 48, -62], [240, 290, -25, -58]],
  ['candles', 'Candles', [321, 1398, -74, 34], [621, 737, 58, -60]],
  ['cups', 'Cocoa', [527, 1341, 76, -55], [838, 692, 76, -49]],
  ['bough', 'Star', [833, 336, -94, 14], [1446, 199, -86, 23]],
  ['gift', 'Present', [403, 1265, 31, -68], [520, 693, -67, 68]],
  ['letter', 'Open letter', [348, 1454, 123, 37], [705, 799, 118, 46]],
] as const

const labels = objects.map(([id, text, phone, desktop]) => {
  const group = document.createElementNS(svg, 'g')
  const line = document.createElementNS(svg, 'path')
  const caption = document.createElementNS(svg, 'text')
  caption.textContent = text
  group.append(line, caption)
  layer.append(group)
  const spot = document.getElementById(id)!
  function highlight(value: boolean) {
    group.classList.toggle('active', value)
  }
  spot.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') highlight(true)
  })
  spot.addEventListener('pointerleave', () => highlight(false))
  spot.addEventListener('focus', () =>
    highlight(spot.matches(':focus-visible')),
  )
  spot.addEventListener('blur', () => highlight(false))
  spot.addEventListener('click', () =>
    highlight(spot.matches(':focus-visible')),
  )
  return { line, caption, phone, desktop, id, group }
})

export function placeHints() {
  const rect = room.getBoundingClientRect()
  const tall = portrait.matches
  const scale = rect.width / (tall ? 898 : 1672)
  const bottom = innerHeight - (tall ? innerHeight * 0.05 + 58 : 20)
  for (const { line, caption, phone, desktop, id } of labels) {
    const [px, py, dx, dy] = tall ? phone : desktop
    const x = rect.left + px * scale,
      y = tall && id === 'sky' ? innerHeight * 0.42 : rect.top + py * scale
    const half = caption.getComputedTextLength() / 2 + 10
    const tx = Math.max(half, Math.min(innerWidth - half, x + dx))
    const ty =
      tall && id === 'sky'
        ? innerHeight * 0.393
        : Math.max(21, Math.min(bottom, y + dy))
    caption.setAttribute('x', String(tx))
    caption.setAttribute('y', String(ty))
    const right = tx > x ? 1 : -1
    const across = id === 'letter'
    const endX = across ? tx - right * (half - 4) : tx - right * 8
    const endY = across ? ty : ty + 13
    line.setAttribute(
      'd',
      `M${x + right * 7} ${y + (across ? 0 : -6)} Q${(x + endX) / 2} ${endY + (across ? 6 : 4)} ${endX} ${endY}`,
    )
  }
}
export function hideHints() {
  layer.classList.remove('all', 'intro')
  explore.setAttribute('aria-pressed', 'false')
  for (const { group } of labels) group.classList.remove('active')
}
explore.onclick = () => {
  const show = !layer.classList.contains('all')
  hideHints()
  if (show) {
    layer.classList.add('all')
    explore.setAttribute('aria-pressed', 'true')
  }
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!explore.contains(e.target as Node)) hideHints()
  },
  true,
)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideHints()
})
document.fonts.ready.then(placeHints)
layer.classList.add('intro')
setTimeout(() => layer.classList.remove('intro'), 6500)
