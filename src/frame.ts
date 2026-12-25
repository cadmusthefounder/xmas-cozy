import { createElement, RotateCw, X } from 'lucide'
import { CanvasTexture, SRGBColorSpace } from 'three/webgpu'

const panel = document.createElement('section')
panel.id = 'keepsake'
panel.popover = 'auto'
panel.setAttribute('role', 'dialog')
panel.setAttribute('aria-label', 'Bedside photograph')
panel.innerHTML = `
<button class="close" aria-label="Put the photo back"></button>
<button id="snapshot" aria-pressed="false">
  <span class="mount"><img alt="Two foxes nuzzling in the snow outside the cabin" src="media/foxes.webp"></span>
  <span class="message" aria-hidden="true">
    <svg viewBox="0 0 150 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" aria-hidden="true">
      <path d="M17 84q32-3 58 0t59-1M26 47q0 30 10 34t20 0q9-6 10-34m-40-1a20 5 0 1 0 .1 0M26 51C7 40 6 68 29 68M84 48q0 24 8 32 8 7 21 .5 7-4 10-32m-39 0a19.5 4.5 0 1 0 .1 0M123 53q15-7 13 5t-17 12"/>
      <path d="M45 36c8-11-10-11 2-24m56 25c-8-11 9-9 0-22" opacity=".66"/>
      <path stroke="#992f23" d="M75 32C42 10 69 2 75 18 85-2 102 17 75 32Z"/>
    </svg>
    Can I take you out<br>for hot chocolate?
  </span>
</button>
<button class="turn">Turn over</button>`
document.body.append(panel)
const [close, photo, turn] = panel.querySelectorAll('button')
close.append(createElement(X, { 'stroke-width': 1.5, 'aria-hidden': 'true' }))
turn.prepend(
  createElement(RotateCw, { 'stroke-width': 1.6, 'aria-hidden': 'true' }),
)
close.onclick = () => panel.hidePopover()
function flip(back: boolean) {
  photo.setAttribute('aria-pressed', String(back))
  photo.firstElementChild!.setAttribute('aria-hidden', String(back))
  photo.lastElementChild!.setAttribute('aria-hidden', String(!back))
  turn.lastChild!.textContent = back ? 'See photo' : 'Turn over'
}
photo.onclick = turn.onclick = () =>
  flip(photo.getAttribute('aria-pressed') !== 'true')

export function openFrame() {
  const from = document.getElementById('frame')!.getBoundingClientRect()
  flip(false)
  panel.showPopover()
  if (
    matchMedia('(prefers-reduced-motion:reduce)').matches ||
    document.getElementById('motion')!.getAttribute('aria-pressed') === 'false'
  )
    return
  const to = panel.getBoundingClientRect()
  const x = from.left + from.width / 2 - (to.left + to.width / 2)
  const y = from.top + from.height / 2 - (to.top + to.height / 2)
  panel.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(.07)` },
      { transform: 'none' },
    ],
    { duration: 480, easing: 'cubic-bezier(.21,.72,.28,1)' },
  )
}

// The same print sits inside the wooden frame on the windowsill.
const miniature = document.createElement('canvas')
miniature.width = 72
miniature.height = 96
export const frameMap = new CanvasTexture(miniature)
frameMap.colorSpace = SRGBColorSpace
const foxes = photo.querySelector('img')!
export function loadPrint(redraw: () => void) {
  const draw = () => {
    miniature.getContext('2d')!.drawImage(foxes, 0, 0, 72, 96)
    frameMap.needsUpdate = true
    redraw()
  }
  if (foxes.naturalWidth) draw()
  else foxes.addEventListener('load', draw, { once: true })
}
