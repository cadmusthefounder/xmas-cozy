import { createElement, RotateCw, X } from 'lucide'

const outings = [
  {
    title: 'Portrait duel',
    line: 'Draw each other in 60 seconds.\nWrong hand only.',
    ink: '#912d21',
    stamp: `
      <g transform="rotate(-8 44 42)">
        <path fill="var(--stock)" d="M20 9h48v60H20z"/>
        <path d="M69 12h2v60H23m1-3v-5m-1-49h41M26 5v7m7-7v7m7-7v7m7-7v7m7-7v7m7-7v7"/>
        <path fill="currentColor" d="M32 38q-6-1-4-7-3-5 4-7 1-5 8-3 4-5 10 0 11-4 10 5 5 2 2 7-4-3-9-2l-6-4q-1 4-10 4l-4 12z"/>
        <path stroke="var(--stock)" d="M31 29q1-4 5-3m5-1q3-5 7-1m7 0 3 1"/>
        <path d="M33 41c-8-10-8 6 0 5q4 12 13 11t11-21m-20 1 4-1m9 0 4 1m-15 2v1m13-1v1m-7-6 3 10-4 1m-5 2q4 8 13 0m-12 9v3l-11 4m20-7v3l9 5"/>
        <path stroke-width="1.3" d="M39 59q4 10 10 0M27 60l6-2m-9 6 6-2m24 5 6-1"/>
      </g>
      <path fill="var(--stock)" d="M60 68l2-11 25-37q3-3 7 3L69 61z"/>
      <path fill="currentColor" d="M60 68l1-6 4 2zm23-42 4-6q3-3 7 3l-4 6z"/>
      <path d="M62 57l7 4m-4-3 20-30m-4 0 7 4M8 71l26 2m31-1 17-2m-13 5 7-1"/>
    `,
  },
  {
    title: 'The long way',
    line: 'Heads, left. Tails, right.\nWe stop at dessert.',
    ink: '#215442',
    stamp: `
      <path d="M45 65V16q0-5 3-5t3 5v49M48 55v11M48 14v6"/>
      <path fill="currentColor" d="M14 17l44 5-2 13-44-5-8-8z"/>
      <path stroke="var(--stock)" d="M12 23l39 4m-34-7-5 3 4 4m30 2 2-4"/>
      <path fill="var(--stock)" d="M34 39l45-5 10 5-8 9-46 5z"/>
      <path d="M39 46l41-6-5-2m5 2-4 5m-29-3 2 5"/>
      <g transform="rotate(25 73 16)">
        <ellipse cx="73" cy="16" rx="10" ry="12"/>
        <path d="M73 4q-13-2-14 12-1 11 13 12M60 12h3m-4 4h4m-4 4h4"/>
        <path fill="currentColor" d="M73 23c-10-9-5-15 0-9 6-7 9 0 0 9z"/>
      </g>
      <path d="m84 27 6 3m-3-8h7m-35 2 2-3M17 63l14-3 13 5 15-2 13-5 15 3m-79 5 18-2m14 3 19 1c-28 2-30 4-20 9m7-1q-8-3 17-4l19-2m-52-9-5-7 8 5 1-4 4 6m34-3 3-5-1 5 6-3"/>
    `,
  },
  {
    title: 'Jazz bar',
    line: 'We make up how the couple\nnext to us met.',
    ink: '#334c68',
    stamp: `
      <path fill="currentColor" d="M24 17l7-4q13-13 19-1c4 9 2 13 6 20l12 22q7 13 12 2 2-5-5-13l13-7q8 22-4 31C71 80 60 73 55 63L41 23q-2-7-10-4l-7 1z"/>
      <path fill="var(--stock)" d="M69 42q8-2 18-15l7 12q-9 1-17 9z"/>
      <ellipse cx="79" cy="34" rx="14" ry="3" fill="currentColor" transform="rotate(-34 79 34)"/>
      <path d="M33 13q8-11 16-6 6 3 7 15m-16 6 13 35m-13-27 9-4m-6 11 9-4m-6 10 9-4m-7 11 9-4m-6 11 9-4"/>
      <path stroke="var(--stock)" d="M45 15q1 9 7 19l13 28q6 14 18 0m-26-8 6-2m-3 8 6-3m-17-31 5-2M84 50l2 8"/>
      <path fill="currentColor" d="M16 55c-1-6 10-11 12-4 1 5-11 10-12 4zm10-3V29l11-4v6l-9 4v17zm40-34c-5-3 1-9 7-7 4 3-1 9-7 7zm6-5V2q11 2 7 9-1-5-5-4v7z"/>
      <path d="M9 63l21-4m-13 7 10-2M34 70l20-3m-11 6 13-2"/>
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
