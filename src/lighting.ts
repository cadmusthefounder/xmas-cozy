import {
  WebGPURenderer,
  QuadMesh,
  MeshBasicNodeMaterial,
  TextureLoader,
  Vector2,
  SRGBColorSpace,
} from 'three/webgpu'
import {
  uv,
  texture,
  uniform,
  vec2,
  vec3,
  max,
  min,
  dot,
  length,
  normalize,
  mix,
  sin,
  smoothstep,
  float,
  If,
  Fn,
  Loop,
} from 'three/tsl'

export const power = {
  shadow: uniform(0.34),
  clear: uniform(0),
  ambient: uniform(1),
  bough: uniform(1),
  tree: uniform(1),
  candles: uniform(1),
  fire: uniform(1),
  ceiling: uniform(1),
  lamp: uniform(0),
  time: uniform(0),
  cursor: uniform(new Vector2(0.5, 0.5)),
}

const renderer = new WebGPURenderer({
  canvas: document.querySelector<HTMLCanvasElement>('#view')!,
  antialias: false,
})
const ready = renderer.init()
const loader = new TextureLoader()
let current: (() => void) | undefined
let cleanup: (() => void) | undefined
let sequence = 0
export function render() {
  current?.()
}

export async function prepare(tall: boolean) {
  const version = ++sequence
  current = undefined
  await ready
  const name = tall ? 'portrait' : 'cabin'
  const images = await Promise.all(
    [
      name + '.jpg?v=7',
      ...[
        'fire',
        'tree',
        'candles',
        'ceiling',
        'depth',
        'normal',
        'effects',
        'glass',
        'bough',
        'ambient',
      ].map((kind) => 'media/' + name + '-' + kind + '.webp?v=7'),
    ].map((src) => loader.loadAsync(src)),
  )
  const dispose = () => images.forEach((image) => image.dispose())
  if (version !== sequence) {
    dispose()
    return
  }
  cleanup?.()
  renderer.setSize(tall ? 898 : 1672, tall ? 1751 : 941, false)
  const [
    photo,
    fire,
    tree,
    candles,
    ceiling,
    depth,
    normals,
    effects,
    glass,
    bough,
    ambient,
  ] = images
  ambient.colorSpace = glass.colorSpace = photo.colorSpace = SRGBColorSpace
  const material = new MeshBasicNodeMaterial()
  const quad = new QuadMesh(material)
  material.colorNode = Fn(() => {
    const pos = vec2(uv().x, uv().y.oneMinus())
    const t = power.time
    // Restrict subpixel wave motion to the fjord, behind the foreground furniture.
    const water = smoothstep(
      tall ? 0.525 : 0.487,
      tall ? 0.535 : 0.502,
      pos.y.oneMinus(),
    )
      .mul(
        smoothstep(
          tall ? 0.678 : 0.653,
          tall ? 0.705 : 0.692,
          pos.y.oneMinus(),
        ).oneMinus(),
      )
      .mul(smoothstep(tall ? 0.53 : 0.45, tall ? 0.56 : 0.48, pos.x))
      .mul(smoothstep(tall ? 0.82 : 0.7, tall ? 0.84 : 0.73, pos.x).oneMinus())
      .mul(smoothstep(0.002, 0.01, pos.x.sub(tall ? 0.613 : 0.548).abs()))
    const wave = sin(
      pos.y
        .mul(870)
        .add(t.mul(1.6))
        .add(sin(pos.x.mul(40).add(t))),
    )
    const coords = pos.add(vec2(water.mul(wave).mul(0.0012), 0))
    const clearView = texture(glass, coords)
    const original = mix(
      texture(photo, coords).rgb,
      clearView.rgb,
      clearView.a.mul(power.clear),
    )
    const mask = texture(effects, pos).rgb
    const strips = texture(ceiling, pos).rgb.pow(2)
    const garland = texture(bough, pos).rgb.pow(2)
    const bulbs = texture(tree, pos).rgb.pow(2)
    const coals = texture(fire, pos).rgb.pow(2)
    const wax = texture(candles, pos).rgb.pow(2)
    const strand = sin(
      pos.y
        .mul(49)
        .add(t.mul(1.55))
        .add(sin(pos.x.mul(63)).mul(2)),
    )
    // A rising wave travels from the lowest boughs to the tip.
    const branch = smoothstep(tall ? 0.27 : 0.24, tall ? 0.7 : 0.94, pos.y).mul(
      0.56,
    )
    const treeGain = smoothstep(branch, branch.add(0.43), power.tree).mul(
      strand.mul(0.18).add(1),
    )
    const flutter = sin(t.mul(8.3))
      .mul(0.06)
      .add(sin(t.mul(11.3)).mul(0.04))
      .add(1)
    const candleGain = power.candles.mul(flutter)
    // Separate room fill from local sources. The blue window stays exposed when
    // the room is dark. The hand light gently stops down the indoor exposure.
    const unlit = original
      .sub(garland)
      .sub(strips)
      .sub(bulbs)
      .sub(coals)
      .sub(wax)
      .max(0)
    const moon = texture(ambient, coords).rgb.min(
      unlit.mul(vec3(0.145, 0.23, 0.38)).add(0.003),
    )
    const fill = power.ambient.mul(power.lamp.mul(0.78).oneMinus())
    const indoor = clearView.a.oneMinus()
    const base = mix(unlit, moon, fill.oneMinus().mul(indoor))
    const occlusion = mask.r
      .mul(1.3)
      .add(mask.g.mul(0.65))
      .min(0.95)
      .mul(power.shadow)
    // Keep the warm bounce on masonry and oak as the general lights go out.
    const distanceToFire = pos
      .sub(tall ? vec2(0.105, 0.34) : vec2(0.106, 0.33))
      .mul(tall ? vec2(1, 1.95) : vec2(1.78, 1))
      .length()
    const spill = smoothstep(0.05, 0.51, distanceToFire)
      .oneMinus()
      .mul(power.fire)
    const distanceToWax = pos
      .sub(tall ? vec2(0.38, 0.21) : vec2(0.37, 0.21))
      .mul(tall ? vec2(1, 1.95) : vec2(1.78, 1))
      .length()
    const glow = smoothstep(0.02, 0.2, distanceToWax).oneMinus().mul(candleGain)
    const bounced = unlit
      .mul(vec3(0.58, 0.32, 0.12))
      .mul(spill.add(glow))
      .mul(fill.oneMinus())
    const dim = base
      .add(bounced)
      .mul(occlusion.oneMinus())
      .add(garland.mul(power.bough))
      .add(strips.mul(power.ceiling).mul(flutter))
      .add(bulbs.mul(min(treeGain, 1)))
      .add(coals.mul(min(power.fire, 1)))
      .add(wax.mul(min(candleGain, 1)))
    const extra = bulbs
      .mul(max(0, treeGain.sub(1)))
      .add(coals.mul(max(0, power.fire.sub(1))))
      .add(wax.mul(max(0, candleGain.sub(1))))
      .toVar()
    If(power.lamp.greaterThan(0.001), () => {
      // Reconstruct view positions at a 35 mm-equivalent focal length.
      const plane = vec2(tall ? 0.53 : 1.03, tall ? 1.03 : 0.58)
      const depthAt = (coord: import('three/webgpu').Node) =>
        texture(depth, coord).level(float(0)).r.oneMinus().mul(6.8).add(0.2)
      const z = depthAt(pos)
      const cursor = vec2(power.cursor.x, power.cursor.y.oneMinus())
      const lampZ = max(0.2, depthAt(cursor).sub(0.65))
      const ray = (coord: import('three/webgpu').Node) =>
        vec3(coord.sub(0.5).mul(plane), -1)
      const point = ray(pos).mul(z)
      const source = ray(cursor).mul(lampZ)
      const delta = source.sub(point)
      const l = normalize(delta)
      const eye = normalize(point.negate())
      const half = normalize(l.add(eye))
      const normal = normalize(
        texture(normals, pos).level(float(0)).rgb.mul(2).sub(1),
      )
      const nl = max(0.001, dot(normal, l))
      const nv = max(0.001, dot(normal, eye))
      const nh = max(0.001, dot(normal, half))
      const rough = mix(0.72, 0.29, smoothstep(0.7, 0.95, normal.y))
      const alpha2 = rough.pow(4)
      const distribution = alpha2.div(
        nh.pow(2).mul(alpha2.sub(1)).add(1).pow(2).mul(Math.PI),
      )
      const k = rough.add(1).pow(2).div(8)
      const visibility = (a: typeof nl) => a.div(mix(a, float(1), k))
      const spec = distribution
        .mul(0.045)
        .mul(visibility(nl))
        .mul(visibility(nv))
        .div(nv.mul(4))
      const shade = float(1).toVar()
      Loop(18, ({ i }) => {
        const probe = mix(point, source, float(i).add(1).div(19))
        const lookup = probe.xy.div(probe.z.negate()).div(plane).add(0.5)
        const gap = probe.z.negate().sub(depthAt(lookup))
        shade.mulAssign(
          float(1).sub(
            smoothstep(0.07, 0.21, gap)
              .mul(float(1).sub(smoothstep(0.35, 0.7, gap)))
              .mul(0.35),
          ),
        )
      })
      const falloff = power.lamp
        .mul(1.75)
        .mul(mix(float(1), shade, power.shadow))
        .div(dot(delta, delta).add(0.22))
      const albedo = original.sub(bulbs).sub(coals).sub(wax).max(0.005).sqrt()
      extra.addAssign(
        albedo
          .mul(nl)
          .add(spec)
          .mul(vec3(1, 0.58, 0.21))
          .mul(falloff),
      )
      const radius = length(pos.sub(cursor).mul(plane))
      const core = smoothstep(0.006, 0.009, radius).oneMinus().mul(22)
      const bloom = float(0.00019).div(radius.pow(2).add(0.00003))
      extra.addAssign(vec3(1, 0.56, 0.18).mul(core.add(bloom)).mul(power.lamp))
    })
    const hdr = dim.div(dim.mul(-0.97).add(1)).add(extra)
    return hdr.div(hdr.mul(0.97).add(1)).clamp(0, 1)
  })()
  current = () => quad.render(renderer)
  cleanup = () => {
    material.dispose()
    dispose()
  }
  render()
}
