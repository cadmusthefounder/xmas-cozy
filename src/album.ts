import { createElement, X } from 'lucide'

const prints = [
  ['tracks', 'Two trails of footprints leading to a cabin by the fjord.'],
  ['scarf', 'Two snowmen sharing a single red scarf.'],
  ['lights', 'Wool mittens touching under the northern lights.'],
] as const
const album = document.createElement('section')
album.id = 'album'
album.popover = 'auto'
album.setAttribute('role', 'dialog')
album.setAttribute('aria-label', 'Instant photographs')
album.innerHTML = `
  <button class="album-close" aria-label="Close photos"></button>
  <button class="print-stack" aria-label="Next photo" aria-describedby="print-description" autofocus></button>
  <span id="print-description" aria-live="polite"></span>`
document.body.append(album)

const [close, pile] = album.querySelectorAll('button')
const description = album.querySelector<HTMLElement>('#print-description')!
close.append(createElement(X, { 'aria-hidden': 'true', 'stroke-width': 1.6 }))
close.onclick = () => album.hidePopover()

const sketches = [
  'M4 19q14 0 19-3l10-9 4 5 8-10 4 8 2-1 6 6 7 2 15-2m-49 3 6-5 3 3 5-7 4 6m-31 6 45-1',
  'M3 22q13 0 21-2c9-2 15-5 18 1C27-1 42 1 44 13 56-5 62 3 43 23q4-7 13-5t23-5M41 20c-7-12-5-19 0-13m4 5q6-9 9-7',
  'M12 18q19-2 22-4l4-11 1 10 9 2-10 2-4 9 1-9-6-3m22-2 6-2 2-6 1 6 6 1-7 1-2 5-1-5-4-1m-9 10q13 0 30-6',
]
const cards = prints.map(([file, alt], index) => {
  const card = document.createElement('span')
  card.className = 'instant-print'
  card.setAttribute('aria-hidden', 'true')
  card.innerHTML = `
    <span class="exposure"><img alt="" draggable="false"></span>
    <svg class="ink" viewBox="0 0 84 28" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${sketches[index]}"/>
    </svg>
    <svg class="turn-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round">
      <path d="M2 14q4-4 19-3m-6-5 7 5-6 6"/>
    </svg>`
  const image = card.querySelector('img')!
  if (!index)
    image.onload = () => {
      if (album.matches(':popover-open') && animate())
        image.animate(
          [
            { filter: 'sepia(.75) contrast(.38) brightness(1.36)' },
            { filter: 'none' },
          ],
          { duration: 1000, easing: 'ease-out' },
        )
    }
  return { card, image, file, alt }
})

function animate() {
  return (
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    document.getElementById('motion')?.getAttribute('aria-pressed') !== 'false'
  )
}
let current = 0
function layOut() {
  for (let i = 0; i < cards.length; i++)
    pile.append(cards[(i + current) % cards.length].card)
  description.textContent = `${current + 1} of ${cards.length}. ${cards[current].alt}`
}

function turn(step: number) {
  const out = cards[current].card
  const start = getComputedStyle(out).transform
  out.style.removeProperty('transform')
  for (const { card } of cards)
    for (const animation of card.getAnimations()) animation.cancel()
  current = (current + step + cards.length) % cards.length
  layOut()
  if (!animate()) return
  // The outgoing print slips under the stack once it clears the other two.
  const swing = `translate(${-step * 119}%, -6%) rotate(${-step * 18}deg)`
  out.animate(
    [
      { transform: start, zIndex: 4 },
      { transform: swing, zIndex: 4, offset: 0.44 },
      { transform: swing, zIndex: 0, offset: 0.45 },
      { transform: getComputedStyle(out).transform, zIndex: 0 },
    ],
    { duration: 550, easing: 'ease-in-out' },
  )
  cards[current].card.animate(
    [
      { transform: step > 0 ? 'rotate(5deg)' : 'rotate(-8deg)' },
      { transform: 'rotate(-2deg)' },
    ],
    { duration: 340, easing: 'ease-out' },
  )
}

let grip: { x: number; y: number } | null = null
let swiped = false
pile.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  swiped = false
  grip = { x: e.clientX, y: e.clientY }
  pile.setPointerCapture(e.pointerId)
}
pile.onpointermove = (e) => {
  if (!e.isPrimary || !grip) return
  const dx = e.clientX - grip.x,
    dy = e.clientY - grip.y
  if (Math.abs(dx) < 6 && !swiped) return
  swiped = true
  const card = cards[current].card
  for (const animation of card.getAnimations()) animation.cancel()
  card.style.transform = `translate(${dx}px,${dy * 0.4}px) rotate(${dx * 0.07 - 2}deg)`
}
pile.onpointercancel = () => {
  grip = null
  cards[current].card.style.removeProperty('transform')
}
pile.onpointerup = (e) => {
  if (!grip || !e.isPrimary) return
  const dx = e.clientX - grip.x,
    dy = e.clientY - grip.y
  grip = null
  if (dy > 72 && dy > Math.abs(dx)) {
    swiped = true
    album.hidePopover()
  } else if (Math.abs(dx) > 32) {
    swiped = true
    turn(dx < 0 ? 1 : -1)
  } else cards[current].card.style.removeProperty('transform')
}
pile.onclick = (e) => {
  if (!e.detail || !swiped) turn(1)
}
window.addEventListener('keydown', (e) => {
  if (
    !album.matches(':popover-open') ||
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    grip
  )
    return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    turn(e.key === 'ArrowRight' ? 1 : -1)
  }
})

export function openAlbum() {
  grip = null
  swiped = false
  current = 0
  for (const { card, image, file } of cards) {
    for (const animation of card.getAnimations()) animation.cancel()
    card.style.removeProperty('transform')
    if (!image.src) image.src = 'media/film-' + file + '.webp'
  }
  layOut()
  album.showPopover()
}
