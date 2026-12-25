import { PerspectiveCamera, Vector3 } from 'three/webgpu'
import { initKettle } from './kettle'
import { openFrame } from './frame'
import { openCards } from './cards'
import { openAlbum } from './album'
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
const areas = [
  ['pages', 'Read', [356, 389, 68], [325, 347, 61]],
  ['cat', 'Pet Juniper', [231, 435, 83], [225, 391, 76]],
  ['reading', 'Lamp', [270, 303, 32], [276, 281, 33]],
  ['shelf', 'Photos', [830, 290, 87], [852, 266, 58]],
  ['radio', 'Radio', [945, 281, 47], [992, 253, 37]],
  ['kettle', 'Kettle', [952, 346, 42], [972, 315, 36]],
  ['bedside', 'Lights', [1127, 271, 72], [1105, 269, 67]],
  ['deal', 'Pick a card', [1141, 382, 52], [1178, 360, 55]],
  ['side-window', 'Northern lights', [1215, 294, 46], [1201, 280, 40]],
  ['frame', 'Photo', [1179, 324, 31], [1145, 306, 31]],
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

document.getElementById('side-window')!.onclick = () =>
  document.getElementById('sky')!.click()
initKettle(document.getElementById('kettle')!)
document.getElementById('frame')!.onclick = openFrame
document.getElementById('deal')!.onclick = openCards
document.getElementById('gift')!.onclick = openGlobe
document.getElementById('pages')!.onclick = openBook
document.getElementById('shelf')!.onclick = openAlbum

const view = new Vector3()
export function placeObjects(
  camera: PerspectiveCamera,
  tall: boolean,
  focus: number,
  turned: boolean,
) {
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
    const width = Math.min(
      innerWidth * 0.38,
      Math.max(46, ((tall ? phone : wide)[2] * focus) / 200),
    )
    button.style.width = width + 'px'
    button.style.height = Math.min(112, Math.max(46, width * 0.6)) + 'px'
    button.style.left = x + 'px'
    button.style.top = y + 'px'
  }
}
