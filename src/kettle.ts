// Keep the steam attached to the spout as the panorama moves or zooms.
export function initKettle(button: HTMLElement) {
  const steam = document.createElement('canvas')
  steam.width = 220
  steam.height = 300
  steam.setAttribute('aria-hidden', 'true')
  const ctx = steam.getContext('2d')!
  const portrait = matchMedia('(max-aspect-ratio:1/1)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const motion = document.getElementById('motion')!
  let frame = 0,
    timer = 0

  const puff = document.createElement('canvas')
  puff.width = puff.height = 40
  const paint = puff.getContext('2d')!
  const vapor = paint.createRadialGradient(20, 20, 0, 20, 20, 20)
  vapor.addColorStop(0, '#fff8ec')
  vapor.addColorStop(0.45, '#ffeeda6b')
  vapor.addColorStop(1, '#ffeeda00')
  paint.fillStyle = vapor
  paint.fillRect(0, 0, 40, 40)

  // Trace the stem, a leaf, and the rolled petals with separate wisps.
  // Sampling by arc length keeps steam from clumping on tight bends.
  function ribbon(
    curve: string,
    start: number,
    duration: number,
    strength: number,
  ) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', curve)
    const length = path.getTotalLength()
    return Array.from({ length: Math.ceil(length / 1.7) }, (_, i) => {
      const u = (i * 1.7) / length
      const { x, y } = path.getPointAtLength(u * length)
      return {
        x,
        y,
        at: start + u * duration,
        weight: strength * Math.min(1, u * 12, (1 - u) * 10),
      }
    })
  }
  const petals = () => [
    ...ribbon('M110 298 C64 253 135 219 95 179', 0, 0.88, 1),
    ...ribbon(
      'M99 244 C107 211 135 222 160 200 C154 226 141 244 105 240',
      0.46,
      0.63,
      0.75,
    ),
    ...ribbon('M107 238 Q128 229 139 222', 0.58, 0.45, 0.38),
    ...ribbon(
      'M100 188 C85 177 54 185 42 147 Q34 117 19 111 C45 109 84 122 92 154',
      0.75,
      0.91,
      1,
    ),
    ...ribbon(
      'M98 187 C70 142 123 122 170 113 C150 127 159 161 117 176 Q101 181 96 189',
      0.89,
      1.05,
      1,
    ),
    ...ribbon(
      'M48 117 Q36 98 48 80 C64 53 114 57 129 80 Q147 91 141 120',
      1.13,
      0.97,
      0.82,
    ),
    ...ribbon('M43 86 C40 111 85 106 105 135', 1.34, 0.66, 0.8),
    ...ribbon(
      'M136 116 C130 81 70 73 72 89 C73 101 109 104 110 90 C112 75 72 64 52 88',
      1.52,
      0.93,
      0.79,
    ),
  ]
  let wisps: ReturnType<typeof petals> | undefined
  function draw(t: number) {
    wisps ??= petals()
    const dissolve = Math.max(0, t - 3.06)
    const alpha = Math.max(0, 1 - dissolve / 2.05) ** 2
    ctx.clearRect(0, 0, 220, 300)
    for (const { x, y, at, weight } of wisps) {
      const age = t - at
      if (age < 0) continue
      const wave = Math.sin(y * 0.082 + x * 0.047 - t * 4.6)
      const swirl = Math.sin(x * 0.092 - y * 0.055 + t * 3.6)
      const amplitude = 1.8 + dissolve * 9
      const r = 7.2 + wave + 1.6 * swirl + dissolve * 10
      const cx = x + wave * amplitude + Math.sin(y * 0.05 + t * 3) * amplitude
      const cy = y + swirl * amplitude - dissolve * 27
      const density = alpha * weight * Math.min(1, age * 6)
      ctx.globalAlpha = density * (0.166 + 0.036 * swirl)
      ctx.drawImage(puff, cx - r, cy - r, r * 2, r * 2)
      // A fainter veil shears away from the denser core and evaporates.
      ctx.globalAlpha = density * 0.024
      ctx.drawImage(
        puff,
        cx - r * 2 + swirl * 6,
        cy - r * 2 - wave * 4 - 6,
        r * 4,
        r * 4,
      )
    }
  }
  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    steam.remove()
  }
  button.addEventListener('click', () => {
    stop()
    Object.assign(steam.style, {
      inset: '50% auto auto ' + (portrait.matches ? '13.5%' : '18%'),
      width: '178%',
      height: 'auto',
      transform: portrait.matches
        ? 'translate(-50%,-105%)'
        : 'translate(-50%,-102%)',
    })
    button.style.overflow = 'visible'
    button.append(steam)
    const start = performance.now()
    function rise(now: number) {
      if (reduced.matches || motion.getAttribute('aria-pressed') === 'false') {
        draw(2.7)
        timer = window.setTimeout(stop, 2300)
        return
      }
      const t = (now - start) / 1000
      if (t > 5.11 || button.hidden) return stop()
      draw(t)
      frame = requestAnimationFrame(rise)
    }
    rise(start)
  })
}
