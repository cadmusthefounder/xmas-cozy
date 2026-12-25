import { setupTour } from './tour'
import { placeHints, hideHints } from './hints'
import { prepare, power, render } from './lighting'
import { air, resizeAir, canvas } from './air'
import { radiance } from './light'

const el = (id: string) => document.getElementById(id)!
const room = el('room')
const tour = el('panorama') as HTMLDialogElement
const video = el('flames') as HTMLVideoElement
const audio = el('crackle') as HTMLAudioElement
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const target = {
  fire: true,
  tree: true,
  candles: true,
  ceiling: true,
  sky: false,
  snow: true,
}
const levels = { fire: 1, tree: 1, candles: 1, ceiling: 1, sky: 0, snow: 1 }
type Key = keyof typeof target
const keys = Object.keys(target) as Key[]
let playing = !reduced.matches,
  sounding = false,
  holding = false,
  choice = -1
let t = 0,
  last = 0,
  frame = 0,
  fireLevel = 1,
  dirty = true
let tall: boolean
let opening = true
let wishStart: number | null = null
function endWish() {
  wishStart = null
  document.body.classList.remove('watching')
  el('return').hidden = true
  room.inert = false
  el('letter').focus({ preventScroll: true })
  hideHints()
  repaint()
}
el('wish').onclick = () => {
  el('note').hidePopover()
  hideHints()
  wishStart = t
  document.body.classList.add('watching')
  room.inert = true
  el('return').hidden = false
  el('return').focus({ preventScroll: true })
  repaint()
}
el('return').onclick = endWish
document.querySelector('main')!.addEventListener('click', (event) => {
  if (wishStart !== null && event.target === event.currentTarget) endWish()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && wishStart !== null) endWish()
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
    resizeAir(tall)
    video.src = tall ? 'media/stove.mp4' : 'media/hearth.mp4'
    video.muted = true
    const [x, y, w, h] = tall ? [28, 992, 160, 216] : [84, 412, 244, 236]
    Object.assign(video.style, {
      left: (100 * x) / canvas.width + '%',
      top: (100 * y) / canvas.height + '%',
      width: (100 * w) / canvas.width + '%',
      height: (100 * h) / canvas.height + '%',
      clipPath: tall
        ? 'polygon(4% 5%,95% 4%,96% 85%,17% 97%,4% 96%)'
        : 'polygon(4% 3%,97% 7%,97% 88%,13% 98%,4% 97%)',
    })
    el('view').style.visibility = 'hidden'
    prepare(tall)
      .then(() => {
        if (layout !== tall) return
        if (opening && playing) {
          levels.tree = 0
          levels.candles = 0
          levels.ceiling = 0.28
          power.tree.value = power.candles.value = 0
          power.ceiling.value = 0.28
          render()
        }
        opening = false
        el('view').style.visibility = 'visible'
        room.classList.add('ready')
        repaint()
      })
      .catch(console.error)
    playback()
  }
  const scale = Math.max(innerWidth / canvas.width, innerHeight / canvas.height)
  const w = scale * canvas.width,
    h = scale * canvas.height
  Object.assign(room.style, {
    width: w + 'px',
    height: h + 'px',
    left: (innerWidth - w) * 0.14 + 'px',
    top: (innerHeight - h) * (tall ? 0.76 : 0.55) + 'px',
  })
  placeHints()
  repaint()
}

function playback() {
  if (!tour.open && playing && target.fire && !document.hidden)
    video.play().catch(() => {})
  else video.pause()
  if (sounding && target.fire && !document.hidden) {
    audio.play().catch((error) => {
      if (error.name !== 'AbortError') {
        sounding = false
        pressed(el('sound'), false)
      }
    })
  } else audio.pause()
  pressed(el('motion'), playing)
  el('motion').setAttribute(
    'aria-label',
    playing ? 'Pause animation' : 'Play animation',
  )
  repaint()
}

function loop(now: number) {
  frame = 0
  if (document.hidden || tour.open) return
  if (now - last < 31 && !dirty) {
    frame = requestAnimationFrame(loop)
    return
  }
  const dt = Math.min(0.075, (now - last) * 0.001)
  last = now
  dirty = false
  if (playing) t += dt
  if (wishStart !== null && t - wishStart > 8.5) endWish()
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
          : key === 'snow'
            ? +target.snow * 0.22
            : key === 'ceiling'
              ? 0
              : +target[key] * 0.35,
      key === 'sky' ? 1.3 : key === 'fire' ? 4 : key === 'tree' ? 2.2 : 5,
    )
  const energy = tall ? radiance.stove : radiance.hearth
  const sample = Math.floor(video.currentTime * 24) % energy.length
  if (playing) fireLevel += (energy[sample] - fireLevel) * 0.7
  power.time.value = t
  power.fire.value = levels.fire * fireLevel
  power.candles.value = levels.candles
  power.ceiling.value = levels.ceiling
  power.tree.value = levels.tree
  power.lamp.value = smooth(power.lamp.value, +holding, 12)
  video.style.opacity = String(video.readyState >= 2 ? levels.fire : 0.001)
  render()
  air(t, playing ? dt : 0, levels.snow, levels.sky, choice, age, levels.candles)
  if (!frame && (playing || transitioning)) frame = requestAnimationFrame(loop)
}
function set(key: Key, value: boolean) {
  target[key] = value
  document
    .querySelectorAll('#' + key + ',[data-light="' + key + '"]')
    .forEach((b) => pressed(b, value))
  if (key === 'fire') {
    if (!value) {
      sounding = false
      pressed(el('sound'), false)
    }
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
      b.onclick = () => set(key, !target[key])
    })
}
el('sound').onclick = () => {
  sounding = !sounding
  pressed(el('sound'), sounding)
  if (sounding) set('fire', true)
  playback()
}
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
    if (panel.matches(':popover-open')) hideHints()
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
    if (e.changedTouches[0].clientY - start > 45) panel.hidePopover()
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
      set('sky', true)
      set('candles', true)
    }),
)

// A press becomes a draggable light. Suppress the synthetic tap after a drag.
let timer = 0,
  used = false,
  pointer = -1
function locate(e: PointerEvent) {
  const rect = room.getBoundingClientRect()
  power.cursor.value.set(
    (e.clientX - rect.x) / rect.width,
    (e.clientY - rect.y) / rect.height,
  )
  repaint()
}
room.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  if (document.querySelector(':popover-open')) {
    used = true
    return
  }
  used = false
  pointer = e.pointerId
  locate(e)
  timer = window.setTimeout(() => {
    used = holding = true
    room.setPointerCapture(pointer)
    repaint()
  }, 320)
}
room.onpointermove = (e) => {
  if (e.pointerId === pointer) locate(e)
}
function release() {
  clearTimeout(timer)
  holding = false
  pointer = -1
  repaint()
}
window.addEventListener('pointerup', release)
window.addEventListener('pointercancel', release)
window.addEventListener('blur', release)
room.addEventListener(
  'click',
  (e) => {
    if (used && e.detail) {
      e.preventDefault()
      e.stopPropagation()
    }
    used = false
  },
  true,
)
window.addEventListener(
  'pointerdown',
  () => {
    opening = false
    if (!tour.open && playing && target.fire && video.paused)
      video.play().catch(() => {})
  },
  true,
)
setupTour(playback, () => ({ playing, fire: target.fire, snow: target.snow }))
video.onloadeddata = repaint
window.addEventListener('resize', fit)
document.addEventListener('visibilitychange', playback)
fit()
