// The set's sounds: the studio's main switch and a few clicks, synthesised
// here, and under them a jazz record playing on the CD player.
// The click that ends the black opening turns them on unless the visitor has
// turned them off before; the toggle's choice is remembered in this browser.

const KEY = 'desk.sound'

const stored = (() => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
})()
let on = stored === 'on'
let ctx: AudioContext | null = null
let master: GainNode | null = null
let hiss: AudioBuffer | null = null
const listeners = new Set<() => void>()

export function soundOn() {
  return on
}

export function onSoundChange(fn: () => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export function setSound(next: boolean) {
  try {
    localStorage.setItem(KEY, next ? 'on' : 'off')
  } catch {
    // private mode: the choice lasts for this visit only
  }
  turn(next)
  if (next) sfx.key()
}

function turn(next: boolean) {
  on = next
  if (next) ambience.start()
  else ambience.stop()
  listeners.forEach((fn) => fn())
}

// The click that ends the black opening: the lights go on, with sound unless
// it was turned off.
export function lightsOn() {
  if (stored !== 'off') turn(true)
  sfx.lights()
}

addEventListener('visibilitychange', () => {
  if (!ctx) return
  if (document.hidden) void ctx.suspend()
  else if (on) void ctx.resume()
})

function audio() {
  if (!on) return null
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    hiss = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate)
    const d = hiss.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

// A burst of filtered noise: the body of every click and clunk.
function burst(a: AudioContext, at: number, dur: number, freq: number, gain: number, type: BiquadFilterType = 'bandpass', out: AudioNode = master!) {
  const src = a.createBufferSource()
  src.buffer = hiss
  const filter = a.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  filter.Q.value = 1.2
  const env = a.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(filter).connect(env).connect(out)
  src.start(at, Math.random() * 0.2, dur)
}

function tone(a: AudioContext, at: number, freq: number, dur: number, gain: number, out: AudioNode = master!) {
  const osc = a.createOscillator()
  osc.frequency.value = freq
  const env = a.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(env).connect(out)
  osc.start(at)
  osc.stop(at + dur)
}

export const sfx = {
  // The studio's main switch thrown: a sharp clack with a bit of ring, the
  // lever settling, then the tubes ticking on and a faint buzz.
  lights() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.015, 6000, 0.7, 'highpass')
    burst(a, t + 0.004, 0.05, 2400, 1.1)
    burst(a, t + 0.006, 0.06, 900, 0.35)
    tone(a, t, 3150, 0.18, 0.03)
    tone(a, t, 4730, 0.12, 0.02)
    burst(a, t + 0.17, 0.03, 3200, 0.3)
    for (const at of [0.32, 0.45, 0.52, 0.7]) {
      burst(a, t + at, 0.012, 7000, 0.12, 'highpass')
      tone(a, t + at, 5200 + Math.random() * 1500, 0.05, 0.012)
    }
    const hum = a.createGain()
    hum.gain.setValueAtTime(0, t + 0.3)
    hum.gain.linearRampToValueAtTime(0.018, t + 0.8)
    hum.gain.exponentialRampToValueAtTime(0.0001, t + 2.6)
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 1200
    hum.connect(master!)
    const o = a.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = 120
    o.connect(band).connect(hum)
    o.start(t + 0.3)
    o.stop(t + 2.6)
  },
  // "Click anywhere to begin": the projector's fan spins up and, half a second
  // later, its lamp strikes: a tick on each flash of Projection.tsx's STRIKE,
  // and the lamp's buzz once it holds.
  projector() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.04, 2600, 0.5)
    const fan = a.createBufferSource()
    fan.buffer = hiss
    fan.loop = true
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 2
    band.frequency.setValueAtTime(300, t)
    band.frequency.exponentialRampToValueAtTime(1400, t + 0.8)
    band.frequency.exponentialRampToValueAtTime(900, t + 1.8)
    const spin = a.createGain()
    spin.gain.setValueAtTime(0, t)
    spin.gain.linearRampToValueAtTime(0.14, t + 0.6)
    spin.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
    fan.connect(band).connect(spin).connect(master!)
    fan.start(t)
    fan.stop(t + 2.2)
    const lamp = t + 0.5
    for (const [at, level] of [[0.04, 0.5], [0.27, 0.35], [0.53, 0.6], [0.66, 0.3]]) {
      burst(a, lamp + at, 0.025, 2200, level)
      burst(a, lamp + at, 0.01, 6500, level * 0.6, 'highpass')
    }
    const buzz = a.createOscillator()
    buzz.type = 'sawtooth'
    buzz.frequency.value = 100
    const thin = a.createBiquadFilter()
    thin.type = 'bandpass'
    thin.frequency.value = 1500
    const fade = a.createGain()
    fade.gain.setValueAtTime(0.0001, lamp + 0.53)
    fade.gain.exponentialRampToValueAtTime(0.08, lamp + 0.58)
    fade.gain.exponentialRampToValueAtTime(0.0001, lamp + 1.1)
    buzz.connect(thin).connect(fade).connect(master!)
    buzz.start(lamp + 0.53)
    buzz.stop(lamp + 1.1)
  },
  slide() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.05, 1400, 0.5)
    tone(a, t, 90, 0.08, 0.25)
    burst(a, t + 0.11, 0.07, 900, 0.6)
    tone(a, t + 0.11, 70, 0.1, 0.3)
  },
  key() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.025, 3200 + Math.random() * 800, 0.45)
    burst(a, t + 0.012, 0.04, 600, 0.25, 'lowpass')
  },
  // one tooth of the platen's line-feed ratchet
  ratchet() {
    const a = audio()
    if (!a) return
    burst(a, a.currentTime, 0.012, 2400 + Math.random() * 400, 0.12)
  },
  bell() {
    const a = audio()
    if (!a) return
    const t = a.currentTime + 0.05
    tone(a, t, 2093, 0.9, 0.08)
    tone(a, t, 4186, 0.5, 0.03)
  },
}

// The bed under the set: a jazz record, faded in once and out when sound goes
// off. Away from the CD player it sounds a room away, muffled and quiet; on
// the Music page it opens up, as if you had walked over to it.
// The track is Pro Sensory's (Alex McCulloch), CC0, from OpenGameArt; any
// loopable file can take its place at public/audio/jazz.mp3.
let track: Promise<AudioBuffer> | null = null
let musicFilter: BiquadFilterNode | null = null
let musicLevel: GainNode | null = null
let focused = false
// silenced while one of the guitar videos plays
let ducked = false

export function setMusicFocus(next: boolean) {
  focused = next
  applyFocus()
}

export function setMusicDucked(next: boolean) {
  ducked = next
  applyFocus()
}

const level = () => (ducked ? 0 : focused ? 0.8 : 0.45)

function applyFocus() {
  if (!ctx || !musicFilter || !musicLevel) return
  const t = ctx.currentTime
  musicFilter.frequency.setTargetAtTime(focused ? 16000 : 2400, t, 0.35)
  musicLevel.gain.setTargetAtTime(level(), t, ducked ? 0.15 : 0.35)
}

const ambience = {
  bed: null as null | { out: GainNode; sources: AudioScheduledSourceNode[] },
  start() {
    const a = audio()
    if (!a || this.bed) return
    const t = a.currentTime
    const out = a.createGain()
    out.gain.setValueAtTime(0, t)
    out.gain.linearRampToValueAtTime(1, t + 3)
    out.connect(master!)
    const bed = { out, sources: [] as AudioScheduledSourceNode[] }
    this.bed = bed

    track ??= fetch(`${import.meta.env.BASE_URL}audio/jazz.mp3`)
      .then((r) => r.arrayBuffer())
      .then((b) => a.decodeAudioData(b))
    track.then(
      (buffer) => {
        if (this.bed !== bed) return
        const src = a.createBufferSource()
        src.buffer = buffer
        src.loop = true
        musicFilter = a.createBiquadFilter()
        musicFilter.type = 'lowpass'
        musicFilter.Q.value = 0.5
        musicLevel = a.createGain()
        src.connect(musicFilter).connect(musicLevel).connect(out)
        musicFilter.frequency.value = focused ? 16000 : 2400
        musicLevel.gain.value = level()
        src.start()
        bed.sources.push(src)
      },
      () => (track = null),
    )
  },
  stop() {
    const bed = this.bed
    if (!bed || !ctx) return
    this.bed = null
    const t = ctx.currentTime
    bed.out.gain.cancelScheduledValues(t)
    bed.out.gain.setValueAtTime(bed.out.gain.value, t)
    bed.out.gain.linearRampToValueAtTime(0, t + 0.6)
    bed.sources.forEach((s) => s.stop(t + 0.7))
  },
}

