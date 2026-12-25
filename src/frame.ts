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
  <span class="message" role="img" aria-label="Two red foxes curled up asleep, their tails tucked together." aria-hidden="true">
    <svg viewBox="0 0 360 370" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <defs>
        <radialGradient id="fox-wash">
          <stop stop-color="#849caf" stop-opacity=".62"/>
          <stop offset=".8" stop-color="#a2b5be" stop-opacity=".43"/>
          <stop offset="1" stop-color="#b5c1c1" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="fox-russet" cx=".38" cy=".29" r=".8">
          <stop stop-color="#f3a453"/><stop offset=".46" stop-color="#cd6227"/><stop offset=".77" stop-color="#a0391d"/><stop offset="1" stop-color="#68291c"/>
        </radialGradient>
        <linearGradient id="fox-ruff" x2=".42" y2="1">
          <stop stop-color="#b77d50"/><stop offset=".47" stop-color="#fff1cf"/><stop offset="1" stop-color="#ba8a61"/>
        </linearGradient>
        <linearGradient id="fox-tail" x1=".08" y1=".93" x2=".65" y2=".13">
          <stop stop-color="#69291c"/><stop offset=".42" stop-color="#ac3e1d"/><stop offset=".75" stop-color="#d76625"/><stop offset="1" stop-color="#ffbd6d"/>
        </linearGradient>
        <filter id="fox-paper" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".36" numOctaves="3" result="flecks"/>
          <feDisplacementMap in="SourceGraphic" in2="flecks" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
          <feBlend in2="flecks" mode="multiply"/>
          <feComposite in2="SourceGraphic" operator="in"/>
        </filter>
        <g id="fox-flank">
          <path fill="url(#fox-russet)" d="M29 266C3 227 20 156 65 136q39-22 72 8l41 61-8 67-102 20z"/>
          <path fill="#73311c" opacity=".74" d="M33 248q-7-37 27-64l-2 14 12-12-1 17 7-10c9 18 47 31 77 29l27 44-102 11z"/>
          <path stroke="#ffcb83" stroke-width="1.5" d="M29 197q6-25 24-40m-10 19 14-19M25 221l4-13m1 1 7-16m-2 1 3-10m8 8 4-10m-4 1 6-10m-12 27 2-5"/>
          <path fill="url(#fox-ruff)" d="M75 161q-2 37 18 64l-1-12q9 19 33 32l-6-12 17 11 13-3 13 2-4-8 10 4 7-16-4 1 7-24-26-24z"/>
          <path stroke="#a67551" stroke-width="1.7" d="M103 198l10 15m-7-8 1 5m7-4 8 12m-3-13 8 9m6-11 5 9m8 1 2 6m17-11-3 9m-5-5-4 10"/>
          <path fill="#4a281d" d="M102 221q17 12 44 9 20-2 25 13l-5 5-51 1z"/>
          <path stroke="#d8925b" d="M153 234q7 1 8 7m-16-6q6 1 7 7m-16-6 4 4"/>
        </g>
        <g id="fox-face">
          <path fill="#4a251a" d="M119 123q7-25 22-39 9 18 4 56z"/>
          <path fill="#efac62" d="M123 122l16-29-1 33z"/>
          <path fill="url(#fox-russet)" d="M69 132q21-24 50-15 25 5 34 31l-1-7 8 20 12 16 6 15q-23 14-62 5l-22-5-26-10 10-1-18-8 7-3-10-4 8-9-6 1z"/>
          <path fill="#44221d" d="M72 145q-15-18-13-63 20 1 48 37z"/>
          <path fill="#c95723" d="M70 143q-7-18-9-56 18 5 43 37z"/>
          <path fill="#44221d" d="M76 143q-9-22-9-45 21 12 29 31z"/>
          <path fill="#f8cb93" d="M76 143l-6-30 8 10-1-7 7 9-3-13 15 15 6 4z"/>
          <path fill="url(#fox-ruff)" d="M64 170q16-18 39-10l-5-4q11 1 19 11l-3-6q17 11 26 20l17 2 18-2q4 6 2 11-11 17-53 9l7 6-27-9 4 5-32-16 8-1-23-10 12-3z"/>
          <path fill="#fff1d4" d="M89 168q19-12 48 18 12 4 31-2l9 5q-11 16-41 10l5-2-27-7 9 9-27-15 4 6-19-14 16 1z"/>
          <path fill="#dd6827" d="M139 148q6 11 14 17l21 14-8 5-14 1-16-13z"/>
          <path fill="#ffbc69" d="M155 166q-9-8-14-18l-4-13-7-6 2 10 7 12-1 6 9 10 15 8z"/>
          <path fill="#321d1b" d="M107 146q14 14 28 5-11 15-28-5zm0 3-8-6 12 5zM164 181q7-7 16 1-1 9-6 10-6 1-10-11z"/>
          <path stroke="#54271c" stroke-width="1.7" d="M112 148q14 12 23 3m12 12 6 1m2-3 2 2m-9 25q9 7 24 3m-27-10-2-2m-3 5-2-1m6 4h-1"/>
          <path stroke="#ffdda2" stroke-width="1.9" d="M108 142q10-6 20 3m-20-6 9-3m-25 4-14 12m21-10-11 8m12-16-4 3m12-12-6 4m12-5-4 4m34 23 4 6m22 23 4-1"/>
          <path stroke="#7d4126" stroke-width="1.1" d="M137 182q-12-11-30-11m29 16q-18-10-36-6m31 9q-13-5-19-3M71 107l5 11m2-7 7 8m7 44-12 5m27-1-6 1m22-40 5 6m-12-5 5 4"/>
        </g>
        <g id="fox-brush">
          <path fill="url(#fox-tail)" d="M22 184Q1 239 38 279l-4-11q20 34 65 44l-8-6q36 20 89 9v-18l-13-49q-34-48-88-31-54 15-57-33z"/>
          <path fill="#78311e" d="M24 213q15 29 55 11-37 23-55-11m10 27q21 18 59 5-36 21-59-5m13 23q25 21 55 13-22 12-55-13z"/>
          <path fill="url(#fox-ruff)" d="M86 218q49-17 77 7l17 19v93q-35-17-68-21l9-3-29-15 11 1-15-17 22 8-29-26 19 6-25-23 19 4-15-13 21 2-20-17 21 7z"/>
          <path fill="#ffefc9" d="M101 221q51-14 79 26v58l-5-13-1 19-12-33 9 8-15-35 10 27-18-25 5 15-18-19 7 14-17-17 2 6-19-13 13 1z"/>
          <path stroke="#ffb968" stroke-width="1.6" d="M33 229q9 10 29 6m-36 4q13 13 25 15m-13 3q12 10 27 11m-22-5q22 21 37 22m-25-12 10 5m-7-14 15 3m-10-6 23 4m-30-27 15-3m-4-6 13-4m-23 50 7 7m13 2 8 3"/>
          <path stroke="#875133" stroke-width="1.4" d="M96 230l14 9m-13 9 16 10m-4-5 11 6m-17 13 23 14m-5-6 12 8m-23 5 18 7m-14-3 8 6m18-13 11 10m-7-22 12 12m3 8 7 6m-15-1 12 7m-25-3 10 4"/>
        </g>
      </defs>
      <ellipse fill="url(#fox-wash)" cx="180" cy="148" rx="173" ry="145"/>
      <circle fill="#fbefcb" cx="181" cy="65" r="30"/>
      <g fill="#fffced" opacity=".9">
        <path d="M105 44q1 9 8 11-7 0-8 10-2-10-8-10 6-1 8-11m181 79q1 8 8 9-7 2-8 10-1-8-8-10 7-1 8-9M45 132q0 6 5 7-5 1-5 7-1-6-6-7 5-1 6-7"/>
        ${Array.from({ length: 92 }, (_, i) => `<circle cx="${180 + 139 * Math.sin(i * 22.19)}" cy="${55 + i * 1.57 + 22 * Math.cos(i * 7.48)}" r="${0.6 + (i % 4) * 0.47}"/>`).join('')}
      </g>
      <g filter="url(#fox-paper)">
        <path fill="#8f432b" d="M156 194q24 16 48 0l-8 58h-32z"/>
        <use href="#fox-flank"/>
        <use href="#fox-flank" transform="translate(360 0) scale(-1 1)"/>
        <use href="#fox-face" transform="rotate(-5 180 186)"/>
        <use href="#fox-face" transform="translate(360 0) scale(-1 1) translate(180 186) rotate(7) scale(1.06) translate(-180 -186)"/>
        <use href="#fox-brush"/>
        <use href="#fox-brush" transform="translate(360 0) scale(-1 1)"/>
      </g>
    </svg>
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
const printContext = miniature.getContext('2d')!
export const frameMap = new CanvasTexture(miniature)
frameMap.colorSpace = SRGBColorSpace
const foxes = photo.querySelector('img')!
export function loadPrint(redraw: () => void) {
  const draw = () => {
    printContext.drawImage(foxes, 0, 0, 72, 96)
    frameMap.needsUpdate = true
    redraw()
  }
  if (foxes.naturalWidth) draw()
  else foxes.addEventListener('load', draw, { once: true })
}
