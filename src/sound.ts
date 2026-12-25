// The speaker mutes and restores the last mix. The radio controls music.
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
// Browser permission is separate from someone's choice to mute a track.
const blocked = new Set<Track>()
let muted = false,
  lit = true
const purr = new Audio()
purr.preload = 'none'
purr.src = 'media/meow.mp3'
export function meow() {
  if (!muted && purr.paused) {
    purr.currentTime = 0
    purr.play().catch(() => {})
  }
}
const audible = (key: Track) =>
  !muted && !blocked.has(key) && mix[key] && (key !== 'fire' || lit)

function sync() {
  const on = audible('music') || audible('fire')
  if (document.hidden || muted) purr.pause()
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
        if (error.name === 'NotAllowedError') blocked.add(key)
        else mix[key] = false
        sync()
      })
  }
}

function toggle(key: Track) {
  const other = key === 'music' ? 'fire' : 'music'
  if (muted || blocked.has(key)) {
    if (!audible(other)) mix[other] = false
    blocked.clear()
    mix[key] = true
    muted = false
  } else if (audible(key) && !audible(other)) {
    muted = true
  } else mix[key] = !mix[key]
  sync()
}

export function setupSound() {
  speaker.onclick = () => {
    muted = audible('music') || audible('fire')
    blocked.clear()
    if (!muted && !audible('music') && !audible('fire')) mix.music = true
    sync()
  }
  buttons.music.onclick = document.getElementById('radio')!.onclick = () =>
    toggle('music')
  buttons.fire.onclick = () => toggle('fire')
  // A tap on a sound control has its own intent. Other gestures simply
  // unlock any tracks the browser declined to start on page load.
  function unlock(e: Event) {
    if (
      muted ||
      !blocked.size ||
      (e.target instanceof Element &&
        e.target.closest('#sound, #radio, [data-track]'))
    )
      return
    blocked.clear()
    sync()
  }
  for (const event of ['pointerup', 'click', 'keydown'])
    document.addEventListener(event, unlock, true)
  document.addEventListener('visibilitychange', sync)
  sync()
}
export function soundFire(enabled: boolean) {
  lit = enabled
  sync()
}
