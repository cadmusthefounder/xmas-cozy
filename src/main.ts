import { syncCat } from './cat'
import {
  changeExposure,
  aim,
  fitWorld,
  turn,
  home,
  scenePoint,
  leaveCat,
} from './tour'
import { controls, setupControls } from './controls'
import { setupSound, soundFire } from './sound'
import { openFrost } from './frost'
import { openTickets } from './tickets'
import { openBiscuit } from './biscuit'
import { prepare, power, render } from './lighting'
import { air, resizeAir, canvas } from './air'
import { radiance } from './light'

const el = (id: string) => document.getElementById(id)!
const room = el('room')
const stage = el('stage')
const hearth = el('hearth')
const video = el('flames') as HTMLVideoElement
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const target = {
  fire: true,
  ambient: false,
  bough: true,
  tree: true,
  candles: true,
  ceiling: true,
  sky: false,
}
const levels = {
  ambient: 0,
  bough: 1,
  fire: 1,
  tree: 1,
  candles: 1,
  ceiling: 1,
  sky: 0,
}
type Key = keyof typeof target
const keys = Object.keys(target) as Key[]
let playing = !reduced.matches,
  holding = false,
  choice = -1
let t = 0,
  last = 0,
  frame = 0,
  fireLevel = 1,
  dirty = true
let tall: boolean
let starStart: number | null = null
let wishStart: number | null = null
el('note').addEventListener('toggle', () => {
  const open = el('note').matches(':popover-open')
  if (open) home()
  wishStart = !open && playing ? t : null
  repaint()
})
const pressed = (button: Element, state: boolean) =>
  button.setAttribute('aria-pressed', String(state))
function repaint() {
  dirty = true
  if (!frame && !document.hidden) frame = requestAnimationFrame(loop)
}
function fit() {
  const layout = portrait.matches
  if (layout !== tall) {
    tall = layout
    resizeAir(tall, repaint)
    video.src = tall ? 'media/stove.mp4?v=7' : 'media/hearth.mp4?v=7'
    video.muted = true
    const [x, y, w, h] = tall ? [36, 1050, 128, 214] : [90, 534, 176, 214]
    Object.assign(hearth.style, {
      backgroundImage: tall
        ? 'url(media/stove-cold.webp)'
        : 'url(media/hearth-cold.webp)',
      left: (100 * x) / canvas.width + '%',
      top: (100 * y) / canvas.height + '%',
      width: (100 * w) / canvas.width + '%',
      height: (100 * h) / canvas.height + '%',
      clipPath: tall
        ? 'polygon(12% 5%,96% 0%,96.5% 85.5%,10% 99.8%,9% 88%,2% 85%,2% 81%,7% 80%,10% 60%,8% 48%,1% 46%,2% 44%,9% 41%,10% 31%,4% 26%,4% 24%,11% 22%)'
        : 'polygon(1.5% 5.6%,98.5% 0%,99% 80.4%,1.5% 99.6%)',
    })
    el('view').style.visibility = 'hidden'
    prepare(tall)
      .then(() => {
        if (layout !== tall) return
        el('view').style.visibility = 'visible'

        repaint()
      })
      .catch(console.error)
    playback()
  }
  // Leave space for the surrounding sphere on tablets instead of cutting
  // the star and coffee table out of the taller phone photograph.
  const horizontal = innerWidth / canvas.width
  const vertical = innerHeight / canvas.height
  const scale = tall
    ? Math.min(vertical * 1.16, Math.max(horizontal * 0.95, vertical * 0.84))
    : Math.min(horizontal * 1.29, Math.max(horizontal, vertical))
  const w = scale * canvas.width,
    h = scale * canvas.height
  Object.assign(room.style, {
    width: w + 'px',
    height: h + 'px',
    left:
      (innerWidth - w) *
        (tall && innerWidth / innerHeight > 0.62 ? 0.38 : 0.14) +
      'px',
    top:
      (innerHeight - h) * (tall ? (h < innerHeight ? 0.4 : 0.76) : 0.55) + 'px',
  })
  fitWorld(tall)
  repaint()
}

function playback() {
  if (playing && (target.fire || levels.fire > 0) && !document.hidden)
    video.play().catch(() => {})
  else video.pause()
  el('motion').title = playing ? 'Pause animation' : 'Play animation'
  pressed(el('motion'), playing)
  syncCat()
  el('motion').setAttribute(
    'aria-label',
    playing ? 'Pause animation' : 'Play animation',
  )
  repaint()
}

function loop(now: number) {
  frame = 0
  if (document.hidden) return
  if (now - last < 31 && !dirty) {
    frame = requestAnimationFrame(loop)
    return
  }
  const dt = Math.min(0.075, (now - last) * 0.001)
  last = now
  dirty = false
  if (playing) t += dt
  if (wishStart !== null && (!playing || t - wishStart > 6)) wishStart = null
  if (starStart !== null && playing && t - starStart > 8) starStart = null
  const constellation = starStart === null ? -1 : playing ? t - starStart : 3.5
  document.body.classList.toggle('wishing', starStart !== null)
  const wish = wishStart !== null
  const age = wishStart === null ? -1 : playing ? t - wishStart - 1.8 : 1.04
  let transitioning = false
  function smooth(from: number, to: number, rate: number) {
    if (!playing || Math.abs(from - to) < 0.001) return to
    transitioning = true
    return to + (from - to) * Math.exp(-dt * rate)
  }
  for (const key of keys)
    levels[key] = smooth(
      levels[key],
      !wish
        ? +target[key]
        : key === 'sky'
          ? 1
          : key === 'ambient'
            ? 0
            : +target[key] * 0.35,
      key === 'sky'
        ? 1.3
        : key === 'fire'
          ? target.fire
            ? 2.75
            : 4
          : key === 'tree'
            ? 2.2
            : 5,
    )
  const energy = tall ? radiance.stove : radiance.hearth
  const sample = Math.floor(video.currentTime * 24) % energy.length
  if (playing) fireLevel += (energy[sample] - fireLevel) * 0.7
  power.time.value = t
  power.fire.value = levels.fire * fireLevel
  power.candles.value = levels.candles
  power.ceiling.value = levels.ceiling
  power.ambient.value = levels.ambient
  power.bough.value = levels.bough
  power.tree.value = levels.tree
  power.lamp.value = smooth(power.lamp.value, +(holding || controls.pinned), 12)
  power.shadow.value = controls.shadow
  changeExposure(levels.sky)
  power.clear.value = controls.mode === 'snow' ? 1 - controls.amount : 1
  // Collapse the flame tips first and let the embers outlast them.
  // The cold plate and video share one clipped aperture and the same logs.
  const heat = levels.fire
  if (!heat && !video.paused) video.pause()
  const fade = Math.sqrt(heat)
  video.style.opacity =
    video.readyState >= 2 ? String(Math.min(1, fade * 1.3)) : '0'
  const edge = 123 - 205 * fade
  video.style.maskImage =
    heat > 0 && heat < 1
      ? `linear-gradient(transparent ${edge - 42}%, black ${edge + 42}%)`
      : 'none'
  render()
  air(
    t,
    playing ? dt : 0,
    controls.amount * (wish ? 0.24 : 1),
    levels.sky,
    choice,
    age,
    constellation,
    Math.min(1, levels.ambient + 0.42 * levels.candles + 0.16 * levels.fire),
  )
  if (!frame && (playing || transitioning)) frame = requestAnimationFrame(loop)
}
function set(key: Key, value: boolean) {
  target[key] = value
  document
    .querySelectorAll('#' + key + ',' + '[data-light="' + key + '"]')
    .forEach((b) => pressed(b, value))
  if (key === 'ceiling') pressed(el('mantel'), value)
  if (key === 'fire') {
    soundFire(value)
    playback()
  }
  repaint()
}
for (const key of keys) {
  document
    .querySelectorAll('[data-light="' + key + '"]')
    .forEach((b) => pressed(b, target[key]))
  document
    .querySelectorAll<HTMLElement>('#' + key + ',[data-light="' + key + '"]')
    .forEach((b) => {
      b.onclick = () => {
        set(key, !target[key])
        if (key === 'candles' && b.hasAttribute('data-light'))
          set('ceiling', target.candles)
      }
    })
}
el('mantel').onclick = () => set('ceiling', !target.ceiling)
setupSound()
el('cookies').onclick = openBiscuit
el('frost').onclick = openFrost
el('glass').addEventListener('toggle', repaint)
el('stocking').onclick = openTickets
el('star').onclick = () => {
  if (!target.bough) set('bough', true)
  starStart = starStart === null ? t : null
  repaint()
}
window.addEventListener('biscuit-change', repaint)
el('motion').onclick = () => {
  playing = !playing
  playback()
}
for (const [trigger, id] of [
  ['menu', 'tray'],
  ['cups', 'cocoa'],
  ['letter', 'note'],
]) {
  const opener = el(trigger),
    panel = el(id)
  opener.setAttribute('popovertarget', id)
  panel.querySelector<HTMLButtonElement>('.close')!.onclick = () =>
    panel.hidePopover()
  panel.addEventListener('toggle', () => {
    opener.setAttribute('aria-expanded', String(panel.matches(':popover-open')))
  })
  let start = 0
  panel.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches[0].clientY
    },
    { passive: true },
  )
  panel.addEventListener('touchend', (e) => {
    if (
      !(e.target instanceof HTMLInputElement) &&
      panel.scrollTop === 0 &&
      e.changedTouches[0].clientY - start > 50
    )
      panel.hidePopover()
  })
}
const choices =
  document.querySelectorAll<HTMLButtonElement>('#cocoa div button')
choices.forEach(
  (b, i) =>
    (b.onclick = () => {
      choice = i
      choices.forEach((c, j) => pressed(c, i === j))
      el('cocoa').hidePopover()
      home()
      repaint()
    }),
)

// A tap activates the object, a drag turns, and a stationary press
// carries the light. Suppress the browser click following either gesture.
let timer = 0,
  used = false,
  dragging = false
const fingers = new Map<number, { x: number; y: number }>()
function span() {
  const [a, b] = fingers.values()
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
}
function locate(e: { clientX: number; clientY: number }) {
  aim(e.clientX, e.clientY)
  const pos = scenePoint(e.clientX, e.clientY)
  power.cursor.value.set(pos.x, pos.y)
  repaint()
}
stage.onpointerdown = (e) => {
  if (e.button !== 0) return
  if (document.querySelector(':popover-open')) {
    used = true
    return
  }
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  clearTimeout(timer)
  if (fingers.size > 1) {
    holding = false
    dragging = used = true
    return
  }
  used = dragging = false
  timer = window.setTimeout(() => {
    used = holding = true
    locate(e)
    if (fingers.has(e.pointerId)) stage.setPointerCapture(e.pointerId)
  }, 320)
}
stage.onpointermove = (e) => {
  const old = fingers.get(e.pointerId)
  if (!old) return
  const x = e.clientX - old.x,
    y = e.clientY - old.y
  if (!holding && !dragging && Math.hypot(x, y) < 7) return
  clearTimeout(timer)
  const before = fingers.size === 2 ? span() : 1
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  used = true
  if (holding) {
    locate(e)
    return
  }
  if (
    !dragging &&
    controls.pinned &&
    room.contains(e.target as Element) &&
    fingers.size === 1
  ) {
    const pt = scenePoint(old.x, old.y)
    if (
      Math.hypot(pt.x - power.cursor.value.x, pt.y - power.cursor.value.y) <
      0.09
    )
      holding = true
  }
  stage.setPointerCapture(e.pointerId)
  if (holding) {
    locate(e)
    return
  }
  dragging = true
  stage.classList.add('moving')
  if (fingers.size === 1) turn(x, y)
  else if (fingers.size === 2) turn(0, 0, span() / before)
}
function release(e?: PointerEvent) {
  if (e) fingers.delete(e.pointerId)
  else fingers.clear()
  if (fingers.size) return
  clearTimeout(timer)
  holding = false
  stage.classList.remove('moving')
  repaint()
}
window.addEventListener('pointerup', release)
window.addEventListener('pointercancel', release)
window.addEventListener('blur', () => release())
stage.addEventListener(
  'click',
  (e) => {
    if (e.detail && (used || (e.target !== el('cat') && leaveCat()))) {
      e.preventDefault()
      e.stopPropagation()
    }
    used = false
  },
  true,
)
window.addEventListener(
  'pointerdown',
  (e) => {
    if (e.target !== el('star') && starStart !== null) {
      starStart = null
      repaint()
    }
    wishStart = null
    if (playing && target.fire && video.paused) video.play().catch(() => {})
  },
  true,
)
setupControls(repaint)
el('lantern').addEventListener('click', () => {
  if (controls.pinned) {
    locate({ clientX: innerWidth * 0.48, clientY: innerHeight * 0.65 })
    el('tray').hidePopover()
  }
})
stage.oncontextmenu = (e) => e.preventDefault()
video.onloadeddata = repaint
window.addEventListener('resize', fit)
document.addEventListener('visibilitychange', playback)
fit()
