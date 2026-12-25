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

  function draw(t: number) {
    const dissolve = Math.max(0, t - 2.3)
    const lift = dissolve * 36
    const alpha = Math.max(0, 1 - dissolve / 2) ** 2
    ctx.clearRect(0, 0, 220, 300)
    // Two ribbons of vapor separate at the tip and turn back in at the top.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 150; i++) {
        const u = i / 150
        const age = t - u * 1.9
        if (age <= 0) break
        const wave = Math.sin(15 * u - t * 5 + side)
        let x = 0,
          y = 0
        if (u < 0.33) {
          const h = u / 0.33
          x =
            -10 * Math.sin(h * Math.PI) + h * (1 - h) * (wave * 16 + side * 18)
          y = -66 * h
        } else {
          const a = ((u - 0.33) / 0.67) * Math.PI
          x = side * 54 * Math.sin(a) ** 3
          y =
            -66 -
            3.3 *
              (17 -
                13 * Math.cos(a) -
                5 * Math.cos(2 * a) +
                2 * Math.cos(3 * a) -
                Math.cos(4 * a))
        }
        const r = 8 + u * 7 + wave * 1.7 + dissolve * 9
        const drift = Math.sin(8 * u - 3 * t) * dissolve * 11
        const cx = 110 + x + drift + u * wave * 3
        const cy = 296 + y - lift + drift * side * 0.4
        // The two cusps sample much more densely than the outer curves.
        const density =
          u < 0.33
            ? 1
            : Math.min(1, 0.22 + Math.abs(u - 0.33) * 8, 0.1 + (1 - u) * 6)
        const fade = density * Math.min(1, age * 6, (1 - u) * 15, u * 35)
        ctx.globalAlpha =
          alpha * fade * (u < 0.33 ? 0.065 : 0.13) * (0.88 + 0.12 * wave)
        ctx.drawImage(puff, cx - r, cy - r, r * 2, r * 2)
      }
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
        draw(2.1)
        timer = window.setTimeout(stop, 2300)
        return
      }
      const t = (now - start) / 1000
      if (t > 4.3 || button.hidden) return stop()
      draw(t)
      frame = requestAnimationFrame(rise)
    }
    rise(start)
  })
}
