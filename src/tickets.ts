import { createElement, RotateCw, X } from 'lucide'

const outings = [
  {
    title: 'Museum',
    venue: 'ArtScience Museum',
    ink: '#912d21',
    stamp: `
      <path fill="currentColor" d="M39 58h22v9H39z"/>
      <path d="M8 68h84M23 73h19m10 0h25"/>
      <path fill="var(--stock)" d="M43 58Q14 53 6 21l19 8-4-17 20 17L46 5l12 22 17-16-2 20 21-11Q86 52 58 58Z"/>
      <path fill="currentColor" d="M8 23l17 7q6 19 19 27Q19 49 8 23M46 6l12 21-7 30-10-28zM74 14l-1 18-17 24z"/>
      <path d="M25 29q18 11 25 29m23-27L55 57"/>
    `,
  },
  {
    title: 'Aquarium',
    venue: 'Singapore Oceanarium',
    ink: '#204c72',
    stamp: `
      <path fill="currentColor" d="M9 42Q19 23 40 24L30 12Q50 10 59 26L74 36Q82 26 94 24L89 41 94 59Q82 56 74 47L58 55 39 68 40 59Q22 57 9 42Z"/>
      <path stroke="var(--stock)" d="M31 27q11 15 0 29m13-18 16 4-15 6m30-11v10M14 45l6-1"/>
      <circle fill="var(--stock)" stroke="none" cx="23" cy="38" r="3"/>
      <circle cx="15" cy="21" r="4"/><circle cx="23" cy="10" r="2"/>
      <path d="M10 65q6-5 12 0t12 0m22 1q6-5 12 0t12 0"/>
    `,
  },
  {
    title: 'Night Safari',
    venue: 'Mandai',
    ink: '#215442',
    stamp: `
      <path fill="currentColor" d="M27 3a14 14 0 1 0 11 19A15 15 0 0 1 27 3Z"/>
      <path fill="currentColor" d="M14 69q34-9 72 0H14ZM48 64l-3-17-10-4 8-1 5 2 4-13 2 12 13-6-12 11 1 17Z"/>
      <path transform="translate(14 7) scale(.8)" fill="currentColor" d="M24 39q-5-8 9-10-1-7 10-7 9-10 21-1 11-3 13 6 16 1 10 10l-25 1-11-5-9 7Z"/>
      <path transform="translate(14 7) scale(.8)" stroke="var(--stock)" d="M31 33q3-5 9-5m4-1q5-6 12-4m8 3q6-1 8 4"/>
      <path d="M81 6v10m-5-5h10M11 34v6m-3-3h6"/>
    `,
  },
]

const tickets = document.createElement('section')
tickets.id = 'tickets'
tickets.popover = 'auto'
tickets.setAttribute('role', 'dialog')
tickets.setAttribute('aria-label', 'Date tickets')
tickets.innerHTML = `
  <button class="close" aria-label="Close tickets"></button>
  <button class="ticket" aria-live="polite" aria-atomic="true">
    <span class="ticket-face">
      <svg aria-hidden="true" viewBox="0 0 200 80" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
        <path fill="currentColor" stroke="none" d="M26 23q2 14 11 15-10 2-11 15-2-13-12-15 10-1 12-15m148 0q2 14 12 15-10 2-12 15-2-13-11-15 10-1 11-15M9 50l1 5 5 1-5 1-1 5-1-5-5-1 5-1zm182-32 1 5 5 1-5 1-1 5-1-5-5-1 5-1z"/>
        <g transform="translate(50 0)"></g>
      </svg>
      <strong></strong><span class="venue"></span>
    </span>
    <span class="stub" aria-hidden="true"><span>Admit two</span><small></small></span>
  </button>
  <button class="again" autofocus>Draw another</button>`
document.body.append(tickets)
const [close, ticket, again] = tickets.querySelectorAll('button')
close.append(createElement(X, { 'aria-hidden': 'true', 'stroke-width': 1.6 }))
again.prepend(
  createElement(RotateCw, { 'aria-hidden': 'true', 'stroke-width': 1.6 }),
)
close.onclick = () => tickets.hidePopover()

let next = 0
function draw() {
  const idea = outings[next]
  ticket.style.setProperty('--ink', idea.ink)
  ticket.querySelector('strong')!.textContent = idea.title
  ticket.querySelector('.venue')!.textContent = idea.venue
  ticket.querySelector('small')!.textContent = 'Nº 1225' + (next + 1)
  ticket.querySelector('g')!.innerHTML = idea.stamp
  next = (next + 1) % outings.length

  for (const effect of ticket.getAnimations()) effect.cancel()
  if (
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.getElementById('motion')?.getAttribute('aria-pressed') === 'false'
  )
    return
  const from = document.getElementById('stocking')!.getBoundingClientRect()
  const to = ticket.getBoundingClientRect()
  const x = from.left + from.width / 2 - to.left - to.width / 2
  const y = from.top + from.height * 0.22 - to.top - to.height / 2
  ticket.animate(
    [
      {
        transform: `translate(${x}px,${y}px) rotate(-19deg) scale(.04)`,
        opacity: 0,
      },
      {
        transform: `translate(${x * 0.82}px,${y * 0.82 - 42}px) rotate(-11deg) scale(.32)`,
        opacity: 1,
        offset: 0.24,
      },
      { transform: 'rotate(-2deg) scale(1.025)', offset: 0.83 },
      { transform: 'rotate(-3deg)' },
    ],
    { duration: 535, easing: 'cubic-bezier(.22,.52,.24,1)' },
  )
}
ticket.onclick = again.onclick = draw

export function openTickets() {
  tickets.showPopover()
  draw()
}
