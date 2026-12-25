import { ArrowLeft, ArrowRight, X, createElement } from 'lucide'

// The opening and closing stanzas of Elinor Wylie's “Velvet Shoes” (1921).
// https://en.wikisource.org/wiki/Nets_to_Catch_the_Wind/Velvet_Shoes
// https://poets.org/poem/velvet-shoes
const verses = [
  [
    'Let us walk in the white snow',
    'In a soundless space;',
    'With footsteps quiet and slow,',
    'At a tranquil pace,',
    'Under veils of white lace.',
  ],
  [
    'We shall walk in velvet shoes:',
    'Wherever we go',
    'Silence will fall like dews',
    'On white silence below.',
    'We shall walk in the snow.',
  ],
]

// Small two-ink woodcuts. The firs use the same printing block at different scales.
const cabin = `
  <path fill="currentColor" d="M93 97v-16l14-12 37 1 11 13v14z"/>
  <path fill="#f9f0d8" d="M88 85l19-18 38 1 13 15-37-1-14-11-15 14z"/>
  <path fill="currentColor" d="M133 75v-11h5v11z"/>
  <path stroke="#af6f43" stroke-width="1.3" fill="none" d="M135 62q8-6-2-9t5-8m1 14q1-3-5-5"/>
  <path fill="#ffca6e" d="M101 83h4v6h-4zM106 83h4v6h-4zM127 86h3v5h-3zM131 86h3v5h-3zM141 86h6v5h-6z"/>
  <path stroke="#fbebc6" opacity=".7" d="M120 85h4m12 0h15m-27 8h15m-44-2h7m-2-11h10m-7-2h5"/>
`

const walkers = `
  <g fill="currentColor" stroke="currentColor" stroke-linecap="round">
    <circle cx="131" cy="84" r="2.7"/>
    <path d="M129 88q2-2 5 0l2 12h-10zM129 100l-2 8h2l2-8m1 0 1 6h2l-1-6"/>
    <path fill="none" stroke-width="1.6" d="M129 89l-4 9m9-9 4 9m0 0 5-10m4 0 4 10"/>
    <path d="M142 97l-1 10h2l2-9 1 11h2l-1-12"/>
    <circle cx="145" cy="83" r="2.9"/>
    <path d="M142 88q3-2 6 0l1 11h-9z"/>
    <path stroke="#983626" fill="#983626" d="M128 84q2-7 6-1zM128 87h6l-1 1h-5q-6 7-12 4 5 0 12-5z"/>
  </g>
  <path fill="none" stroke="currentColor" opacity=".57" stroke-linecap="round" stroke-width="1.8" d="M128 111h1m12 2h1m-10 1h2m13 2h2m-22 3h2m11 2h2m-10 3h2m12 3h2m-28 4h3m12 4h3m-28 4h4m11 4h3m-30 6h5m9 5h4"/>
`

function engraving(page: number) {
  const id = 'fir-' + page
  const forest = (x: number, y: number, size: number) =>
    `<use href="#${id}" transform="translate(${x} ${y}) scale(${size})"/>`
  const distant = Array.from({ length: 35 }, (_, i) =>
    forest(
      23 + i * 6.7,
      97 - Math.cos(i * 0.36) * 6,
      0.18 + 0.14 * Math.sin(i * 2.4) ** 2,
    ),
  ).join('')
  const snow = Array.from(
    { length: 75 },
    (_, i) =>
      `<circle cx="${((i * 113) % 220) + 27}" cy="${((i * 71) % 93) + 6}" r="${i % 3 === 1 ? 1 : 0.55}"/>`,
  ).join('')
  return `<svg viewBox="0 0 276 160" aria-hidden="true">
    <defs>
      <path id="${id}" fill="currentColor" d="M-1 1l-1-11-16 4 6-5-11 2 11-7-6 1 12-9-9 4 3-4-7 2 12-10-7 2 7-8-9 3 11-10-4 1 2-4-7 3 10-11-7 3 8-10-3 1 5-7-5 2 5-8-1-1 3-11 1 12 6 9-5-2 7 11-5-2 7 8-3 1 6 6-11-5 13 15-5-2 1 3-6-2 10 9-3 1 6 5-12-4 12 10-9-3 10 8-6-1 11 8-7-1 3 3-17-4v10z"/>
      <clipPath id="hill-${page}"><path d="M23 89Q17 12 138 6q111 0 111 82l-11 18H37z"/></clipPath>
    </defs>
    <g clip-path="url(#hill-${page})">
      <path fill="currentColor" d="M0 0h276v101H0z"/>
      <circle cx="${page ? 90 : 170}" cy="34" r="12" fill="#fce3a2"/>
      <g fill="#e7e4ca" opacity=".46">
        <path d="M21 53l34-17 18 11 9-3 15 9 33-15 29 24 27-15 12 9 13-17 35 12 20 48H20z"/>
        <path fill="#fff" d="M68 70l60-31-11 12 7-2-4 7 10-4-18 12 18-5-24 18zm108 0 35-31-4 12 6-3-5 12 7-4-12 17z"/>
      </g>
      <path fill="#f7ecd3" d="M10 86q29-24 91-14 90 18 166-19v57H10z"/>
      <g opacity=".82">${distant}</g>
      <path fill="#f7ecd3" d="M19 93Q127 73 256 95v20H18z"/>
      ${page ? '' : cabin}
      <g fill="#fff4d9">${snow}</g>
    </g>
    <path fill="none" stroke="currentColor" stroke-linecap="round" d="M8 104q50-11 81-8t63 0q57-3 111 9m-222 4 19-2m-6 5 26-3m-55 0 6-1m16 10 40-3m73-3q26 6 61 4m-20 6-21-3m-4 9-10-2m20-25 54 8m-160 17-14 2m21-26 11-1m69 2 15 2"/>
    ${forest(44, 104, 0.8)}${forest(65, 99, 0.6)}${forest(206, 99, 0.59)}${forest(229, 104, 0.88)}
    ${page ? walkers : `<path stroke="currentColor" fill="none" d="M101 96q-16 5 14 7t-6 12q-34 8-5 21m6-40q-6 4 19 6t11 11q-28 10-13 17 8 5 31 8m-34-29-5 2m-15 15 2 3m4-9 7-3m7 20 17 6m-18-3 9 4"/>`}
  </svg>`
}

const book = document.createElement('section')
book.id = 'book'
book.popover = 'auto'
book.setAttribute('aria-label', 'Velvet Shoes by Elinor Wylie')
book.setAttribute('role', 'dialog')
book.innerHTML = `
  <div class="leaves" aria-live="polite" aria-atomic="true"></div>
  <button aria-label="Close book" autofocus></button>
  <div class="folio"><button aria-label="Previous page"></button><span></span><button aria-label="Next page"></button></div>
`
document.body.append(book)
const leaves = book.querySelector<HTMLElement>('.leaves')!
const [close, prev, next] = book.querySelectorAll('button')
const counter = book.querySelector('span')!
for (const [button, icon] of [
  [close, X],
  [prev, ArrowLeft],
  [next, ArrowRight],
] as const) {
  button.append(
    createElement(icon, { 'aria-hidden': 'true', 'stroke-width': 1.4 }),
  )
}

let page = 0
function show(index: number) {
  const lines = verses[index].map((line) => `<span>${line}</span>`).join('')
  leaves.innerHTML = `
    <div class="plate">${engraving(index)}<h2>Velvet Shoes</h2></div>
    <div class="verse"><p>${lines}</p>
    ${index ? '<cite>Elinor Wylie, 1921</cite>' : ''}
    </div>`
  page = index
  prev.disabled = page === 0
  next.disabled = page === verses.length - 1
  counter.textContent = `${page + 1} / ${verses.length}`
}

function turn(direction: number) {
  if (!verses[page + direction]) return
  show(page + direction)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const lifting = leaves.querySelector<HTMLElement>(
    direction > 0 ? '.plate' : '.verse',
  )!
  const spread = lifting.offsetWidth < leaves.offsetWidth
  const sheet = spread ? lifting : leaves
  const angle = spread ? direction * 79 : -79
  for (const animation of sheet.getAnimations()) animation.cancel()
  sheet.animate(
    [
      {
        transform: `perspective(850px) rotateY(${angle}deg)`,
        filter: 'brightness(.78)',
      },
      { transform: 'none', filter: 'brightness(1)' },
    ],
    { duration: 360, easing: 'cubic-bezier(.16,.64,.32,1)' },
  )
}

close.onclick = () => book.hidePopover()
prev.onclick = () => turn(-1)
next.onclick = () => turn(1)
let start: { x: number; y: number } | undefined
book.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button'))
    return
  start = { x: e.clientX, y: e.clientY }
  book.setPointerCapture(e.pointerId)
}
book.onpointercancel = () => {
  start = undefined
}
book.onpointerup = (e) => {
  if (!start || !e.isPrimary) return
  const dx = e.clientX - start.x,
    dy = e.clientY - start.y
  start = undefined
  if (Math.abs(dy) > 55 && dy > Math.abs(dx)) book.hidePopover()
  else if (Math.abs(dx) > 32) turn(dx < 0 ? 1 : -1)
  else if (Math.hypot(dx, dy) < 10) turn(page === 0 ? 1 : -1)
}
window.addEventListener('keydown', (e) => {
  if (!book.matches(':popover-open') || e.altKey || e.metaKey || e.ctrlKey)
    return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    turn(e.key === 'ArrowRight' ? 1 : -1)
  }
})

export function openBook() {
  show(0)
  book.showPopover()
}
