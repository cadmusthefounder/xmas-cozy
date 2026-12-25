import {
  CanvasTexture,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  WebGPURenderer,
  RepeatWrapping,
} from 'three/webgpu'
import { hideHints } from './hints'

const panel = document.querySelector<HTMLDialogElement>('#panorama')!
const screen = document.querySelector<HTMLCanvasElement>('#sphere')!
const message = panel.querySelector('p')!
const buttons = panel.querySelectorAll<HTMLButtonElement>('[data-view]')
const camera = new PerspectiveCamera(75, 1, 0.01, 20)
const scene = new Scene()
const material = new MeshBasicMaterial()
const globe = new Mesh(new SphereGeometry(10, 96, 64).scale(-1, 1, 1), material)
scene.add(globe)
const loader = new TextureLoader()
const fingers = new Map<number, { x: number; y: number }>()
let renderer: WebGPURenderer | undefined
let yaw = 0,
  pitch = 0,
  zoom = 1,
  token = 0,
  frame = 0,
  wake = 0
let loading = false
let moving = false,
  lit = false,
  snowing = false,
  previous = 0
let tween: {
  start: number
  from: number
  to: number
  tilt: number
  end: number
} | null = null
const turns: Record<string, number> = { fire: 0.322, window: 0.5, nook: 0.058 }
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const video = panel.querySelector('video')!
const cold = new Image()

// A patch sits on the same sphere as the panorama, so its edges stay fixed
// when turning the camera. The source plate is 4096 x 2048.
function patch(x: number, y: number, w: number, h: number, scale: number) {
  const layer = document.createElement('canvas')
  layer.width = w * scale
  layer.height = h * scale
  const map = new CanvasTexture(layer)
  map.colorSpace = SRGBColorSpace
  map.generateMipmaps = false
  map.minFilter = LinearFilter
  const unit = Math.PI / 2048
  const geo = new SphereGeometry(
    9.93,
    48,
    32,
    x * unit,
    w * unit,
    y * unit,
    h * unit,
  ).scale(-1, 1, 1)
  const mesh = new Mesh(
    geo,
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  mesh.visible = false
  scene.add(mesh)
  return { c: layer.getContext('2d')!, mesh, map }
}
const stove = patch(1074, 1068, 270, 258, 1)
const glass = patch(1540, 650, 1340, 660, 0.5)
const flakes = Array.from({ length: 410 }, () => ({
  x: Math.random() * 670,
  y: Math.random() * 330,
  s: Math.random(),
}))
const box = new Path2D('M7 15L267 6L267 213L28 256L7 248Z')
const pane = new Path2D(
  'M48 30Q330-15 663 37V216L613 206L515 240L494 255L445 257L436 307H72L42 237L76 221L56 179L33 135L37 92Z',
)
function animate(ms: number) {
  const dt = Math.min(0.1, (ms - previous) / 1000)
  previous = ms
  if (tween) {
    const u = Math.min(1, (ms - tween.start) / 940)
    const ease = u * u * (3 - 2 * u)
    yaw = tween.from + (tween.to - tween.from) * ease
    pitch = tween.tilt + (tween.end - tween.tilt) * ease
    if (u === 1) tween = null
  }
  const facing = (a: number) => Math.cos(yaw - a * 2 * Math.PI) > 0.07
  stove.mesh.visible =
    facing(0.295) && (lit ? video.readyState >= 2 : cold.naturalWidth > 0)
  if (stove.mesh.visible) {
    const { c, map } = stove
    c.save()
    c.clip(box)
    c.drawImage(lit ? video : cold, 0, 0, 270, 258)
    c.restore()
    map.needsUpdate = true
  }
  glass.mesh.visible = snowing && facing(0.54)
  if (glass.mesh.visible) {
    const { c, map } = glass
    c.clearRect(0, 0, 670, 330)
    c.save()
    c.clip(pane)
    c.fillStyle = '#fff'
    for (const f of flakes) {
      f.x = (f.x + dt * (4 + 3 * f.s)) % 670
      f.y = (f.y + dt * (8 + f.s * f.s * 27)) % 330
      c.globalAlpha = 0.14 + f.s * 0.45
      c.beginPath()
      c.arc(f.x, f.y, 0.36 + 0.89 * f.s * f.s, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
    map.needsUpdate = true
  }
}

function draw() {
  if (frame || !panel.open || !renderer || !material.map) return
  clearTimeout(wake)
  frame = requestAnimationFrame((ms) => {
    frame = 0
    if (!panel.open || !material.map) return
    animate(ms)
    camera.fov =
      (camera.aspect < 1 ? 90 : Math.max(48, 87 - camera.aspect * 13)) / zoom
    camera.updateProjectionMatrix()
    camera.lookAt(
      Math.cos(pitch) * Math.cos(yaw),
      Math.sin(pitch),
      Math.cos(pitch) * Math.sin(yaw),
    )
    renderer!.render(scene, camera)
    if (
      tween ||
      (moving && (glass.mesh.visible || (lit && stove.mesh.visible)))
    ) {
      if (tween || fingers.size) draw()
      else wake = window.setTimeout(draw, 32)
    }
  })
}
function size() {
  if (!panel.open || !renderer) return
  const w = panel.clientWidth,
    h = panel.clientHeight
  const ratio = Math.min(devicePixelRatio, 1920 / Math.max(w, h))
  renderer.setSize(Math.floor(w * ratio), Math.floor(h * ratio), false)
  camera.aspect = w / h
  draw()
}
function center() {
  tween = null
  yaw = (camera.aspect < 1 ? 0.35 : 0.386) * Math.PI * 2
  pitch = -0.14
  buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'))
  zoom = 1
  draw()
}
function move(x: number, y: number, magnify = 1) {
  tween = null
  buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'))
  const speed = (camera.fov * Math.PI) / 180 / screen.clientHeight
  yaw -= x * speed * (camera.aspect < 0.8 ? 1.5 : 1)
  pitch = Math.min(1.42, Math.max(-1.42, pitch + y * speed))
  zoom = Math.max(0.88, Math.min(2.15, zoom * magnify))
  if (!loading) message.textContent = ''
  draw()
}
function span() {
  const [a, b] = fingers.values()
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
}
screen.onpointerdown = (e) => {
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  screen.setPointerCapture(e.pointerId)
}
screen.onpointermove = (e) => {
  const old = fingers.get(e.pointerId)
  if (!old) return
  const before = fingers.size === 2 ? span() : 1
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (fingers.size === 1) move(e.clientX - old.x, e.clientY - old.y)
  else if (fingers.size === 2) move(0, 0, span() / before)
}
screen.onlostpointercapture = (e) => fingers.delete(e.pointerId)
screen.onwheel = (e) => {
  e.preventDefault()
  move(0, 0, Math.exp(-e.deltaY * 0.0015))
}
panel.onkeydown = (e) => {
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
    move(x, y, z)
  }
}
async function load() {
  const version = ++token
  loading = true
  message.textContent = 'Loading panorama…'
  try {
    renderer ??= new WebGPURenderer({ canvas: screen })
    await renderer.init()
    if (version !== token) return
    size()
    const map = await loader.loadAsync('media/window.jpg')
    if (version !== token) {
      map.dispose()
      return
    }
    map.colorSpace = SRGBColorSpace
    map.wrapS = RepeatWrapping
    material.map?.dispose()
    material.map = map
    material.needsUpdate = true

    message.textContent = matchMedia('(pointer:coarse)').matches
      ? 'Swipe to look around'
      : 'Drag to look around'
    center()
  } catch (error) {
    if (version === token)
      message.textContent = 'Couldn’t load this view. Tap a view to retry.'
    console.error(error)
  } finally {
    if (version === token) loading = false
  }
}
export function setupTour(
  sync: () => void,
  state: () => { playing: boolean; fire: boolean; snow: boolean },
) {
  document.getElementById('tour')!.onclick = () => {
    hideHints()
    panel.showModal()
    sync()
    const { playing, fire, snow } = state()
    moving = playing
    lit = fire
    snowing = playing && snow
    if (fire && playing) {
      video.muted = true
      video.play().catch(() => {})
    }
    if (!fire) cold.src = 'media/cold.jpg'
    load()
  }
  video.onloadeddata = draw
  cold.onload = draw
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        if (loading) return
        if (!material.map) {
          load()
          return
        }
        const view = b.dataset.view!
        message.textContent = ''
        const angle = turns[view] * Math.PI * 2 - yaw
        const to = yaw + Math.atan2(Math.sin(angle), Math.cos(angle))
        const end = view === 'window' ? -0.035 : -0.16
        if (reduced.matches || !moving) {
          yaw = to
          pitch = end
        } else
          tween = { start: performance.now(), from: yaw, to, tilt: pitch, end }
        buttons.forEach((other) =>
          other.setAttribute('aria-pressed', String(b === other)),
        )
        draw()
      }),
  )
  document.getElementById('center')!.onclick = center
  document.getElementById('exit')!.onclick = () => panel.close()
  window.addEventListener('resize', size)
  panel.onclose = () => {
    token++
    video.pause()
    tween = null
    fingers.clear()
    clearTimeout(wake)
    material.map?.dispose()
    material.map = null
    sync()
  }
}
