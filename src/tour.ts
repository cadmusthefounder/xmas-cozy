import {
  Vector3,
  Mesh,
  MeshBasicNodeMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  WebGPURenderer,
  RepeatWrapping,
} from 'three/webgpu'
import { catMap, loadCat, seeCat } from './cat'
import { meow } from './sound'
import { clearHover, placeHints } from './hints'

import { frameMap, loadPrint } from './frame'
import { cardMap } from './cards'
import { sideWeather, weatherMap } from './pane'
import {
  uv,
  vec2,
  float,
  dot,
  uniform,
  positionLocal,
  smoothstep,
  texture,
  vec3,
  mix,
} from 'three/tsl'
import { objects, bearing, placeObjects } from './objects'
import { power } from './lighting'

const stage = document.querySelector<HTMLElement>('#stage')!
const room = document.querySelector<HTMLElement>('#room')!
const button = document.querySelector<HTMLButtonElement>('#tour')!
const screen = document.querySelector<HTMLCanvasElement>('#sphere')!
const camera = new PerspectiveCamera(75, 1, 0.01, 20)
const scene = new Scene()
const material = new MeshBasicNodeMaterial()
scene.add(new Mesh(new SphereGeometry(10, 160, 96).scale(-1, 1, 1), material))
const loader = new TextureLoader()
const renderer = new WebGPURenderer({ canvas: screen })
const ready = renderer.init()
let yaw = 0,
  pitch = 0,
  zoom = 1,
  f = 1,
  cx = 0,
  cy = 0,
  version = 0,
  layout = '',
  loaded = false,
  frame = 0
let turning = false
loadCat(() => {
  if (loaded) renderer.render(scene, camera)
})
const cat = objects.find((item) => item.button.id === 'cat')!
let beforeCat: { yaw: number; pitch: number; zoom: number } | undefined
cat.button.onclick = () => {
  meow()
  beforeCat ??= { yaw, pitch, zoom }
  const [x, y] = layout === 'portrait' ? cat.phone : cat.wide
  glide(
    ((x - 630) * Math.PI) / 630,
    ((315 - y) * Math.PI) / 630,
    Math.max(zoom, Math.min(2.15, innerHeight / (f * 0.56))),
  )
}
export function leaveCat() {
  if (!beforeCat) return false
  const previous = beforeCat
  beforeCat = undefined
  glide(previous.yaw, previous.pitch, previous.zoom)
  return true
}
loadPrint(() => {
  if (loaded) renderer.render(scene, camera)
})
const reading = uniform(1),
  bedside = uniform(1),
  cursor = uniform(new Vector3(-1, 0, 0))
let exposure = ''
for (const [key, light] of [
  ['reading', reading],
  ['bedside', bedside],
] as const) {
  const target = document.getElementById(key)!
  target.setAttribute('aria-pressed', 'true')
  target.onclick = () => {
    light.value = 1 - light.value
    target.setAttribute('aria-pressed', String(!!light.value))
    if (loaded) renderer.render(scene, camera)
  }
}
let skyLevel = 0
export function changeExposure(sky = skyLevel) {
  skyLevel = sky
  if (!loaded) return
  const value = [
    power.ambient.value,
    power.shadow.value,
    power.lamp.value,
  ].join(',')
  const sideVisible = Math.abs(wrap(yaw - 2.83)) < 1.48
  if (sideVisible) sideWeather(power.time.value, sky)
  if (value !== exposure || power.lamp.value > 0.001 || sideVisible) {
    exposure = value
    renderer.render(scene, camera)
  }
}
export function aim(x: number, y: number) {
  if (loaded)
    cursor.value
      .set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
      .unproject(camera)
      .normalize()
}

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

// The CSS plane and spherical background share a pinhole camera, including
// the off-center crop used on narrow displays. Focal lengths are in photo pixels.
export function fitWorld(tall: boolean) {
  const w = parseFloat(room.style.width),
    h = parseFloat(room.style.height)
  f = w * (tall ? 630 / 898 : 690 / 1672)
  cx = parseFloat(room.style.left) + w / 2
  cy = parseFloat(room.style.top) + h / 2
  stage.style.perspectiveOrigin = cx + 'px ' + cy + 'px'
  if (beforeGlass) aimAtGlass(tall, true)
  const name = tall ? 'portrait' : 'cabin'
  if (name !== layout) {
    layout = name
    loaded = false
    room.classList.remove('blend')
    screen.style.visibility = 'hidden'
    const id = ++version
    Promise.all([ready, loader.loadAsync('media/' + name + '-world.jpg?v=7')])
      .then(([, map]) => {
        if (id !== version) {
          map.dispose()
          return
        }
        map.colorSpace = SRGBColorSpace
        map.wrapS = RepeatWrapping
        material.map?.dispose()
        material.map = map
        // The outpaint has no depth scan. Falloff here follows angular distance,
        // while the front image uses the reconstructed depth and normal maps.
        const direction = positionLocal.normalize()
        const spot = (x: number, y: number, r: number) =>
          smoothstep(
            0,
            r,
            direction.sub(vec3(bearing(x, y))).length(),
          ).oneMinus()
        const book = tall ? spot(278, 328, 0.67) : spot(282, 307, 0.63)
        const kitchen = spot(927, 302, 0.76).mul(0.24)
        const bed = spot(1155, 288, 0.78)
        const background = texture(map).rgb
        const patch = vec2(
          uv()
            .x.mul(4096)
            .sub(tall ? 3629 : 3749)
            .div(160),
          uv()
            .y.oneMinus()
            .mul(2048)
            .sub(tall ? 1192 : 1120)
            .div(100)
            .oneMinus(),
        )
        const cards = texture(cardMap, patch)
        const px = uv().x.mul(4096)
        const py = uv().y.oneMinus().mul(2048)
        const printY = py.sub(tall ? 1040 : 980).div(31)
        const printX = px
          .sub(tall ? 3820 : 3710)
          .sub(printY.mul(tall ? 0 : 4))
          .div(23)
        const framed = printX
          .greaterThan(0)
          .and(printX.lessThan(1))
          .and(printY.greaterThan(0))
          .and(printY.lessThan(1))
        const print = texture(frameMap, vec2(printX, printY.oneMinus()))
        const picture = framed.select(
          mix(background, print.rgb.mul(vec3(0.89, 0.69, 0.51)), print.a),
          background,
        )
        const furnished = mix(
          picture,
          cards.rgb.mul(vec3(0.97, 0.8, 0.65)),
          cards.a,
        )
        // Tangent plane for the little house. Direct latitude/longitude
        // placement would stretch its roof as the viewer looks down.
        const pet = cat.point[tall ? 0 : 1]
        const right = new Vector3(0, 1, 0).cross(pet).negate().normalize()
        const up = right.clone().cross(pet)
        const facing = dot(direction, vec3(pet))
        const local = vec2(
          dot(direction, vec3(right)),
          dot(direction, vec3(up)),
        ).div(facing.max(0.01))
        const at = local.div(tall ? vec2(0.485, 0.438) : vec2(0.425, 0.384))
        const tile = texture(catMap, at.add(0.5))
        // Bound the sample even at grazing angles where a low mip level
        // could leak the averaged colour into the opposite side of the room.
        const inTile = facing
          .greaterThan(0.9)
          .and(at.x.abs().lessThan(0.5))
          .and(at.y.abs().lessThan(0.5))
        const kitty = inTile.select(tile.a, float(0))
        const original = mix(
          furnished,
          tile.rgb.mul(vec3(0.83, 0.62, 0.47)),
          kitty,
        )
        const intensity = power.ambient.mul(power.lamp.mul(0.76).oneMinus())
        const fill = mix(vec3(0.067, 0.104, 0.18), vec3(1), intensity)
        const pools = book
          .mul(reading)
          .add(kitchen)
          .add(kitty.pow(6).mul(reading.mul(0.42).add(0.16)))
          .add(bed.mul(bedside))
          .min(1)
        const lamps = book
          .mul(reading.oneMinus())
          .add(bed.mul(bedside.oneMinus()))
          .mul(0.97)
          .oneMinus()
        const light = fill.add(vec3(1).sub(fill).mul(pools)).mul(lamps)
        const radius = direction.sub(cursor).length()
        const beam = float(0.024).div(radius.pow(2).add(0.002)).mul(power.lamp)
        const shade = power.shadow.mul(0.38).oneMinus()
        const wall = original
          .mul(light)
          .mul(shade)
          .add(vec3(1, 0.61, 0.23).mul(beam).mul(original.sqrt().add(0.055)))
        const x = uv().x.mul(4096).sub(3686),
          y = uv().y.oneMinus().mul(2048).sub(815)
        const top = tall
          ? float(97).sub(x.mul(0.06))
          : float(78).sub(x.mul(0.191))
        const window = x
          .greaterThan(tall ? 142 : 183)
          .and(x.lessThan(tall ? 342 : 277))
          .and(y.greaterThan(top))
          .and(y.lessThan(tall ? 249 : 192))
        const outside = tall
          ? window.and(x.greaterThan(167).or(y.lessThan(215)))
          : window
        const weather = texture(
          weatherMap,
          vec2(x.div(410), y.div(350).oneMinus()),
        )
        const twilight = tall ? original : original.mul(vec3(0.38, 0.5, 0.67))
        material.colorNode = outside.select(
          mix(twilight, weather.rgb, weather.a),
          wall,
        )
        material.needsUpdate = true
        room.classList.add('blend')
        loaded = true
        screen.style.visibility = 'visible'
        size()
      })
      .catch((error) => {
        if (id === version) {
          layout = ''
          button.textContent = 'Retry'
        }
        console.error(error)
      })
  }
  if (loaded) size()
  else placeHints()
}
function size() {
  const dpr = Math.min(
    devicePixelRatio,
    2048 / Math.max(innerWidth, innerHeight),
  )
  renderer.setSize(
    Math.round(innerWidth * dpr),
    Math.round(innerHeight * dpr),
    false,
  )
  draw()
}
function draw() {
  if (!loaded) return
  const w = innerWidth,
    h = innerHeight,
    focus = f * zoom
  const away =
    Math.abs(wrap(yaw)) > 0.001 ||
    Math.abs(pitch) > 0.001 ||
    Math.abs(zoom - 1) > 0.001
  if (away !== turning) {
    turning = away
    if (away) document.getElementById('guide')!.classList.add('learned')
    document.body.classList.toggle('turning', away)
    button.textContent = away ? 'Home' : '360°'
    button.setAttribute('aria-label', away ? 'Home view' : '360° view')
  }
  stage.style.perspective = focus + 'px'
  room.style.transform = away
    ? `translateZ(${focus}px) rotateX(${pitch}rad) rotateY(${yaw}rad) translateZ(${-f}px)`
    : 'none'
  room.inert = Math.cos(yaw) < 0
  camera.fov = (2 * Math.atan(h / (2 * focus)) * 180) / Math.PI
  camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
  camera.lookAt(
    -Math.cos(pitch) * Math.cos(yaw),
    Math.sin(pitch),
    -Math.cos(pitch) * Math.sin(yaw),
  )
  if (Math.abs(wrap(yaw - 2.83)) < 1.48) sideWeather(power.time.value, skyLevel)
  renderer.render(scene, camera)
  placeObjects(camera, layout === 'portrait', focus, away)
  seeCat(!cat.button.hidden)
  placeHints(camera)
}
export function scenePoint(x: number, y: number) {
  // Unproject pointer onto the image plane even after a turn.
  const u = (x - cx) / (f * zoom),
    v = (y - cy) / (f * zoom)
  const z = Math.cos(pitch) + v * Math.sin(pitch)
  const distance = z * Math.cos(yaw) - u * Math.sin(yaw)
  if (distance < 0.01) return { x: -3, y: -3 }
  const px = (f * (u * Math.cos(yaw) + z * Math.sin(yaw))) / distance
  const py = (f * (v * Math.cos(pitch) - Math.sin(pitch))) / distance
  return { x: 0.5 + px / room.offsetWidth, y: 0.5 + py / room.offsetHeight }
}
export function turn(x: number, y: number, scale = 1) {
  cancelAnimationFrame(frame)
  clearHover()
  yaw = wrap(yaw - x / (f * zoom))
  pitch = Math.min(1.36, Math.max(-1.36, pitch + y / (f * zoom)))
  zoom = Math.min(2.2, Math.max(0.88, zoom * scale))
  draw()
  // Panning away or manually zooming out ends the close-up too.
  if (cat.button.hidden || (beforeCat && scale < 1 && zoom <= beforeCat.zoom))
    beforeCat = undefined
}
function glide(angle: number, targetPitch = 0, targetZoom = 1, duration = 950) {
  cancelAnimationFrame(frame)
  const a = yaw,
    b = pitch,
    c = zoom,
    delta = wrap(angle - yaw)
  const start = performance.now()
  const instant =
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.getElementById('motion')!.getAttribute('aria-pressed') === 'false'
  const tick = (ms: number) => {
    const r = instant ? 1 : Math.min(1, Math.max(0, (ms - start) / duration))
    const u = r * r * (3 - 2 * r)
    pitch = b * (1 - u) + targetPitch * u
    zoom = c * (1 - u) + targetZoom * u
    yaw = r === 1 ? angle : a + delta * u
    draw()
    if (r < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}
// Centre the same patch of window in both photographs. A tap returns
// to the original camera even if the user had already panned or zoomed.
let beforeGlass: { yaw: number; pitch: number; zoom: number } | undefined
export function paneRect(tall: boolean) {
  return tall
    ? { x: 681, y: 1016, size: 250, width: 898, height: 1751 }
    : { x: 1075, y: 539, size: 270, width: 1672, height: 941 }
}
function aimAtGlass(tall: boolean, instant: boolean) {
  const { x, y, size, width, height } = paneRect(tall)
  const focal = tall ? 630 : 690
  const distance = Math.hypot(x - width / 2, focal)
  const angle = Math.atan2(x - width / 2, focal)
  const tilt = Math.atan2(height / 2 - y, distance)
  const scale = (Math.min(innerWidth, innerHeight) * distance) / (f * size)
  if (instant) {
    cancelAnimationFrame(frame)
    yaw = angle
    pitch = tilt
    zoom = scale
  } else glide(angle, tilt, scale, 710)
}
export function focusGlass() {
  beforeGlass = { yaw, pitch, zoom }
  aimAtGlass(layout === 'portrait', false)
}
export function leaveGlass() {
  if (!beforeGlass) return
  const saved = beforeGlass
  beforeGlass = undefined
  glide(saved.yaw, saved.pitch, saved.zoom, 650)
}
export function home() {
  beforeCat = undefined
  if (turning) glide(0)
}
button.onclick = () => {
  if (!layout) {
    button.textContent = '360°'
    fitWorld(matchMedia('(max-aspect-ratio:1/1)').matches)
  } else if (turning) home()
  else glide(2.59)
}
stage.onwheel = (e) => {
  e.preventDefault()
  turn(0, 0, Math.exp(-e.deltaY * 0.001))
}
window.addEventListener('keydown', (e) => {
  if (
    document.querySelector(':popover-open') ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return
  if (e.key === 'Escape' && !leaveCat()) home()
  const delta: Record<string, number[]> = {
    ArrowRight: [-55, 0],
    ArrowLeft: [55, 0],
    ArrowUp: [0, 55],
    ArrowDown: [0, -55],
    '+': [0, 0, 1.12],
    '-': [0, 0, 0.89],
  }
  if (delta[e.key]) {
    e.preventDefault()
    const [x, y, z] = delta[e.key]
    turn(x, y, z)
  }
})
