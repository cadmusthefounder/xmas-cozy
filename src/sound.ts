// The speaker mutes and restores the last audible mix. The radio controls music.
type Track = 'music' | 'fire'
const speaker = document.getElementById('sound')!
const tracks = {
  music: document.querySelector<HTMLAudioElement>('#record')!,
  fire: document.querySelector<HTMLAudioElement>('#crackle')!,
}
const buttons = {
  music: document.querySelector<HTMLButtonElement>('[data-track=music]')!,
  fire: document.querySelector<HTMLButtonElement>('[data-track=fire]')!,
}
const mix = { music: true, fire: true }
let muted = true,
  lit = true
// A tap on Juniper is a one-shot sound, independent of the ambient loops.
// Honour an explicit mute even if the cat is tapped again.
const purr = new Audio()
purr.preload = 'none'
purr.src = 'media/meow.mp3'
let silent = false
export function meow() {
  if (!silent && purr.paused) {
    purr.currentTime = 0
    purr.play().catch(() => {})
  }
}
const audible = (key: Track) => !muted && mix[key] && (key !== 'fire' || lit)

function sync() {
  const on = audible('music') || audible('fire')
  if (!muted) silent = false
  if (document.hidden || silent) purr.pause()
  speaker.title = on ? 'Mute' : 'Play ambience'
  speaker.setAttribute('aria-label', speaker.title)
  speaker.setAttribute('aria-pressed', String(on))
  buttons.fire.disabled = !lit
  const radio = document.getElementById('radio')!
  radio.setAttribute(
    'aria-label',
    audible('music') ? 'Pause music' : 'Play music',
  )
  radio.setAttribute('aria-pressed', String(audible('music')))
  for (const key of ['music', 'fire'] as const) {
    const audio = tracks[key]
    buttons[key].setAttribute('aria-pressed', String(audible(key)))
    if (!audible(key) || document.hidden) audio.pause()
    else if (audio.paused)
      audio.play().catch((error) => {
        if (error.name === 'AbortError' || !audible(key)) return
        mix[key] = false
        sync()
      })
  }
}

function toggle(key: Track) {
  const other = key === 'music' ? 'fire' : 'music'
  if (muted) {
    mix[other] = false
    mix[key] = true
    muted = false
  } else if (audible(key) && !audible(other)) {
    silent = muted = true
  } else mix[key] = !mix[key]
  sync()
}

export function setupSound() {
  speaker.onclick = () => {
    muted = audible('music') || audible('fire')
    silent = muted
    if (!muted && !audible('music') && !audible('fire')) mix.music = true
    sync()
  }
  buttons.music.onclick = document.getElementById('radio')!.onclick = () =>
    toggle('music')
  buttons.fire.onclick = () => toggle('fire')
  document.addEventListener('visibilitychange', sync)
  sync()
}
export function soundFire(enabled: boolean) {
  lit = enabled
  sync()
}
