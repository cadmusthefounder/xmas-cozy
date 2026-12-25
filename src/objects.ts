import { PerspectiveCamera, Vector3 } from 'three/webgpu'
import { openBook } from './book'
import { openGlobe } from './globe'

// Angular anchors, measured on a 1260 by 630 equirectangular proof.
export function bearing(x: number, y: number) {
  const a = ((x - 630) * Math.PI) / 630
  const v = ((315 - y) * Math.PI) / 630
  return new Vector3(
    -Math.cos(a) * Math.cos(v),
    Math.sin(v),
    -Math.sin(a) * Math.cos(v),
  )
}
const stage = document.getElementById('stage')!
const record = document.getElementById('record') as HTMLAudioElement
const music = document.getElementById('music')!
const cue = document.getElementById('explore')!
const areas = [
  ['pages', 'Read', [356, 389, 68], [325, 347, 61]],
  ['reading', 'Lamp', [270, 303, 32], [276, 281, 33]],
  ['shelf', 'Read', [830, 290, 87], [852, 266, 58]],
  ['radio', 'Music', [945, 281, 47], [992, 253, 37]],
  ['kettle', 'Cocoa', [952, 346, 42], [972, 315, 36]],
  ['bedside', 'Lights', [1133, 276, 85], [1130, 285, 82]],
  ['side-window', 'Northern lights', [1209, 299, 54], [1200, 285, 40]],
] as const

export const objects = areas.map(([id, name, phone, wide]) => {
  const button = document.createElement('button')
  button.className = 'object'
  button.id = id
  button.hidden = true
  button.setAttribute('aria-label', name)
  button.dataset.name = name
  stage.append(button)
  return {
    button,
    phone,
    wide,
    point: [bearing(phone[0], phone[1]), bearing(wide[0], wide[1])],
  }
})

const radio = document.getElementById('radio')!
function reflectMusic() {
  const name = record.paused ? 'Play music' : 'Pause music'
  music.title = name
  radio.dataset.name = name
  for (const button of [music, radio]) {
    button.setAttribute('aria-pressed', String(!record.paused))
    button.setAttribute('aria-label', name)
  }
}
music.onclick = radio.onclick = () => {
  if (record.paused) record.play().catch(reflectMusic)
  else record.pause()
}
record.onplay = record.onpause = reflectMusic
reflectMusic()
document.getElementById('side-window')!.onclick = () =>
  document.getElementById('sky')!.click()
document.getElementById('gift')!.onclick = openGlobe
document.getElementById('pages')!.onclick = document.getElementById(
  'shelf',
)!.onclick = openBook
document.getElementById('kettle')!.setAttribute('popovertarget', 'cocoa')

const view = new Vector3()
let timer = 0
export function placeObjects(
  camera: PerspectiveCamera,
  tall: boolean,
  focus: number,
  turned: boolean,
) {
  let found = false
  for (const { button, phone, wide, point } of objects) {
    view.copy(point[tall ? 0 : 1]).project(camera)
    const x = ((view.x + 1) * innerWidth) / 2,
      y = ((1 - view.y) * innerHeight) / 2
    const visible =
      turned &&
      view.z < 1 &&
      view.z > 0 &&
      x > 0 &&
      x < innerWidth &&
      y > 0 &&
      y < innerHeight
    button.hidden = !visible
    if (!visible) continue
    found = true
    const width = Math.min(
      innerWidth * 0.38,
      Math.max(46, ((tall ? phone : wide)[2] * focus) / 200),
    )
    button.style.width = width + 'px'
    button.style.height = Math.min(112, Math.max(46, width * 0.6)) + 'px'
    button.style.left = x + 'px'
    button.style.top = y + 'px'
    button.style.setProperty(
      '--offset',
      Math.max(55 - x, Math.min(innerWidth - 55 - x, 0)) + 'px',
    )
    button.classList.toggle('below', y < 96)
  }
  clearTimeout(timer)
  stage.classList.remove('suggest')
  if (found && cue.getAttribute('aria-pressed') !== 'true') {
    timer = window.setTimeout(() => {
      stage.classList.add('suggest')
      timer = window.setTimeout(() => stage.classList.remove('suggest'), 3300)
    }, 500)
  }
}
