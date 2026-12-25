import {
  createIcons,
  Compass,
  X,
  VolumeX,
  Volume2,
  Play,
  Pause,
  SlidersHorizontal,
  Flame,
  TreePine,
  Lamp,
  LampCeiling,
  Eclipse,
  Lightbulb,
  Moon,
  Snowflake,
  CloudRain,
  Cloud,
  Wind,
  CloudFog,
  MoonStar,
  Star,
  Music2,
  AudioLines,
} from 'lucide'

export const controls = {
  mode: 'snow',
  amount: 0.56,
  wind: 0.18,
  mist: 0.06,
  shadow: 0.34,
  pinned: false,
}

export function setupControls(repaint: () => void) {
  createIcons({
    icons: {
      Compass,
      X,
      VolumeX,
      Volume2,
      Play,
      Pause,
      SlidersHorizontal,
      Flame,
      TreePine,
      Lamp,
      LampCeiling,
      Eclipse,
      Lightbulb,
      Moon,
      Snowflake,
      CloudRain,
      Cloud,
      Wind,
      CloudFog,
      MoonStar,
      Star,
      Music2,
      AudioLines,
    },
    attrs: { 'stroke-width': 1.55, 'aria-hidden': 'true' },
  })
  const tabs = document.querySelectorAll<HTMLButtonElement>(
    '#tray header [aria-controls]',
  )
  for (const tab of tabs)
    tab.onclick = () => {
      for (const item of tabs) {
        item.setAttribute('aria-pressed', String(item === tab))
        document.getElementById(item.getAttribute('aria-controls')!)!.hidden =
          item !== tab
      }
    }
  const modes = document.querySelectorAll<HTMLButtonElement>('[data-mode]')
  for (const mode of modes)
    mode.onclick = () => {
      controls.mode = mode.dataset.mode!
      for (const item of modes)
        item.setAttribute('aria-pressed', String(item === mode))
      const amount = document.querySelector<HTMLInputElement>('#amount')!
      amount.disabled = controls.mode === 'clear'
      if (!amount.disabled && !controls.amount) {
        amount.value = '56'
        amount.dispatchEvent(new Event('input'))
      }
      repaint()
    }
  for (const key of ['amount', 'wind', 'mist', 'shadow'] as const) {
    const input = document.querySelector<HTMLInputElement>('#' + key)!
    const update = () => {
      controls[key] = input.valueAsNumber / 100
      input.style.setProperty('--fill', input.value + '%')
      repaint()
    }
    input.addEventListener('input', update)
    update()
  }
  const lamp = document.getElementById('lantern')!
  lamp.onclick = () => {
    controls.pinned = !controls.pinned
    lamp.setAttribute('aria-pressed', String(controls.pinned))
    repaint()
  }
}
