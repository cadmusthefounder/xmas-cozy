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
    <svg viewBox="0 0 236 147" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">
      <defs>
        <g id="fir-sketch">
          <path d="M0 0q-1-37 1-73m0 4-7 13 6-3-12 16 10-5-13 17 12-5-14 17 12-5-14 13 21-7 18 6-14-15 10 5L3-40l11 7L3-49l7 4-8-14 4 1-5-14"/>
          <path d="m2-31 6 5m-8 0-10 7m12-2 6 2m-9-32-4 3m3 7-6 5"/>
        </g>
      </defs>
      <path opacity=".54" d="m31 74 28-28 14 12 26-34 27 29 12-9 13 11 28-32 37 42m-51-20 14-22 3 15 5 6m-85-16-10 20 8-8 5 3 2-9M57 49l-7 15"/>
      <use href="#fir-sketch" transform="translate(38 115) scale(1.13)"/>
      <use href="#fir-sketch" transform="translate(63 108) scale(.7)"/>
      <use href="#fir-sketch" transform="translate(192 110) scale(.93)"/>
      <use href="#fir-sketch" transform="translate(213 114) scale(.66)"/>
      <path fill="#f8edda" d="M68 108V79l27-27 55 1 30 29-8 1v23l-48 2z"/>
      <path d="m62 84 32-34 57 1 29 31-58 1-27-26-27 29zM94 50l31 30 50-1M73 84v24m44-30v31m6-24v22m49-24v24m-95-28h36m-34-4h28m-22-5h17"/>
      <path d="M139 60V43h11v17m-12-17v-4h14l-2 4m-7-9c15-13-15-14 6-27m2 26c4-5-1-7 1-10"/>
      <path fill="#dd9d55" d="M81 85h10v12H81zm47 2h16v13h-16zm21-1h17v13h-17z"/>
      <path d="M86 85v12m-5-6h10m45-4v13m21-14v13m-29-6h38m-70 15V85h13v23m-4-11h1M12 119q42-13 78-10t56-1q54-3 76 9m-161 1 12-2m40-5q33 5 4 13t-24 19m14-31q25 4-7 11t-36 15m96-18q22-4 42-1m-60 9 15-2M26 126h13m22 4h9"/>
      <path stroke="#8b3027" d="M101 30C87 19 97 14 101 21c7-9 13 0 0 9z" transform="translate(-29 -11)"/>
    </svg>
    My other opener<br>was “hey”.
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
