import { createElement, RotateCw, X } from 'lucide'

const outings = [
  {
    title: 'Supper',
    line: 'Chomp Chomp. You order for me,\nI’ll order for you.',
    ink: '#912d21',
    stamp: `
      <ellipse cx="50" cy="52" rx="45" ry="18"/>
      <ellipse cx="50" cy="52" rx="39" ry="13"/>
      <g transform="rotate(32 50 40)">
        ${[34,47,60].map(x=>`<g transform="translate(${x} 0)">
          <path d="M0 7v66"/>
          <path fill="currentColor" d="M-4 12q6-5 9 1l-1 10 2 7-2 10 1 10q-3 6-10 2l1-12-2-14 2-5z"/>
          <path stroke="var(--stock)" d="M-4 20l6-3m-3 6 5-2m-9 12 7-3m-6 13 6-3m-4 7 6-3"/>
        </g>`).join('')}
      </g>
      <path fill="var(--stock)" d="M60 47h29q-1 15-14 15T60 47"/>
      <ellipse fill="currentColor" cx="74.5" cy="47" rx="14.5" ry="5"/>
      <path stroke="var(--stock)" d="M67 47l1-1m5 2 2-1m5-1h1"/>
    `,
  },
  {
    title: 'Marina Barrage',
    line: 'I’ll bring a picnic and a kite.\nYou get to watch me run.',
    ink: '#215442',
    stamp: `
      <path d="M38 54C25 52 4 66 19 72s27-21 47-13 12 17 28 10"/>
      <path fill="var(--stock)" d="M38 54l-9-39L64 4l21 31z"/>
      <path fill="currentColor" d="M29 15L64 4 51 23 38 54l47-19-34-12z"/>
      <path d="M29 15q25 6 56 20M38 54 64 4m-53 26 11-4M6 37l12-4m56-26 11 5"/>
      <path fill="currentColor" d="M20 51l10 10-1-12-7 14zm21 8 13 7-3-12-7 16z"/>
    `,
  },
  {
    title: 'East Coast',
    line: 'One tandem bike. You steer.\nI’ll pretend to pedal.',
    ink: '#334c68',
    stamp: `
      <circle cx="18" cy="52" r="15"/><circle cx="82" cy="52" r="15"/>
      <path stroke-width="2.7" d="M18 52l11-23 9 23H18m11-23h44L58 52H38l15-23 5 23m-5-23-2-8m-22 8-3-8m56 31L70 16h9q7 1 2 7m-40-5 9 4"/>
      <path stroke-width="5" d="M21 20h11m14 0h11"/>
      <path d="M38 46v12h5m15 0V46h6M8 72h30m10 1h39M8 27h8M4 32h8"/>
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
