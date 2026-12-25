import { createElement, RotateCw, X } from 'lucide'

const outings = [
  {
    title: 'Arcade',
    line: 'Loser buys fries.',
    ink: '#912d21',
    stamp: `
      <path d="M31 11l30-6 13 6-4 12-4 2 2 14 9 5-3 23-30 5-14-7 1-22 4-3 1-15-5-3z"/>
      <path d="M31 11l14 5 29-5m-29 5-1 10 26-4m-26 4 1 16 23-4m-23 4-6 8 38-6m-38 6 2 20m-10-27 8 7M43 55l30-5m-24-6 1-5"/>
      <path fill="currentColor" d="M48 18l22-4-1 5-21 4zm-1 10 17-3 1 11-17 3zM33 27l8 3 1 10-7 2 3-3 1-9zm12 30 25-4-1 11-23 5zM35 15l6 2-1 7-5-2z"/>
      <path stroke="var(--stock)" d="M51 33l3-1 1 2 3-5 3 2 2-1m-9 28 6-1v5l-6 1z"/>
      <circle fill="currentColor" cx="50" cy="39" r="2.4"/>
      <path d="M60 43h2m3-1h2M31 47l5 5m-5-1 5 5m-5-1 5 5m-5-1 5 5m-5-1 5 5M20 71l16-1m10 5 32-5m-13 5 19-3"/>
    `,
  },
  {
    title: 'Bookshop',
    line: 'Pick a book for each other.',
    ink: '#215442',
    stamp: `
      <path d="M19 50l19-7 43 6q-5 4-2 10l-20 9-40-6q-6-4 0-12zM19 50l40 7 22-8M59 57q-4 5 0 11m1-8 17-7m-17 11 16-7"/>
      <path fill="currentColor" d="M21 52l33 6-1 7-33-5q-3-4 1-8z"/>
      <path stroke="var(--stock)" d="M25 53v7m4-6v7m19-4v7m-15-6 10 2"/>
      <path d="M20 40l22-9 41 4q5 5 1 10l-22 10-42-6q4-5 0-9zm0 0 43 5 20-10m-20 10q5 6-1 10m-37-12 34 5m-33-2 34 5m11-8 1 5m3-7 1 5m3-7 1 5"/>
      <path d="M31 37Q45 18 69 12m-29 17q-1-13 7-16-1 11-7 16zm7-6q11-2 15 3-12 3-15-3zM30 36q2-9-8-11 0 7 8 11z"/>
      <path fill="currentColor" d="M65 14Q63 5 71 8q9-6 12 2-1 10-10 10z"/>
      <path stroke="var(--stock)" d="M67 11q3 0 7 6-2-7 6-7"/>
      <path d="M12 64l27 5m-13-1 11 3m28-2 13-6m-16 9 11-4"/>
    `,
  },
  {
    title: 'Dumplings',
    line: 'Rock, paper, scissors for the last one.',
    ink: '#334c68',
    stamp: `
      <ellipse cx="50" cy="43" rx="36" ry="11"/>
      <path d="M14 43l3 17q8 15 66 2l3-19M15 48q20 19 70 1m-69 6q23 16 68 0m-58 9 2-8m9 11 1-8m11 9v-8m10 7 1-7m10 5 1-7m7 5 1-7"/>
      <path fill="var(--stock)" d="M21 44q3-10 12-13l4-4 5 3 2 2 5 1 6 12q-17 9-34-1zm20 4q2-9 10-10l6-6 6 2 3-1 2 3q9 3 10 10-15 9-37 2z"/>
      <path d="M31 38l6-10m0 12 4-10m1 8 2-5m6 14q1-5 7-14m-1 13 6-11m2 10 2-11m4 10-2-8m-16-5L86 5m-31 28L92 12"/>
      <path d="M27 26q-5-5 0-10t-1-9m10 14q-5-4 0-8t0-9m9 20q-4-3 0-7t1-6m-27 56 15 4m-7-1 14 3m12-1 29-6m-12 6 9-2"/>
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
      <strong></strong><span class="pitch"></span>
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
  ticket.querySelector('.pitch')!.textContent = idea.line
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
