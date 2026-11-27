import { useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { music, type Album } from '../content/misc'
import { CloseSheet } from './Misc'
import { onSoundChange, setMusicDucked, setSound, soundOn } from '../sound'

// The Music page: a crate of records, spines out, on an oak shelf that curves
// away at both ends. The selected record turns to face you with its vinyl
// half out of the sleeve; click it to pull the record out and read about it.
// All CSS 3D: each record is a box with a cover, a spine and a back.

const asset = (path: string) => (/^(https?:)?\/\//.test(path) ? path : import.meta.env.BASE_URL + path)
const pad = (n: number) => String(n + 1).padStart(3, '0')

// The record that is out plays: its preview fades in once the crate stops
// moving, and the room's jazz goes quiet under it. With sound off it waits
// for a click.
function usePreview(rec: Album) {
  const sound = useSyncExternalStore(onSoundChange, soundOn)
  const audio = useRef<HTMLAudioElement | null>(null)
  const fade = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)

  const ramp = (el: HTMLAudioElement, to: number, ms: number, done?: () => void) => {
    cancelAnimationFrame(fade.current)
    const from = el.volume
    const t0 = performance.now()
    const tick = (t: number) => {
      const u = Math.min(1, (t - t0) / ms)
      el.volume = from + (to - from) * u
      if (u < 1) fade.current = requestAnimationFrame(tick)
      else done?.()
    }
    fade.current = requestAnimationFrame(tick)
  }

  // one audio element for the page; the jazz comes back when it stops
  useEffect(() => {
    const el = new Audio()
    el.preload = 'none'
    const on = () => {
      setPlaying(true)
      setMusicDucked(true)
    }
    const off = () => {
      setPlaying(false)
      setMusicDucked(false)
    }
    el.addEventListener('playing', on)
    el.addEventListener('pause', off)
    el.addEventListener('ended', off)
    audio.current = el
    return () => {
      cancelAnimationFrame(fade.current)
      el.pause()
      el.removeAttribute('src')
      setMusicDucked(false)
    }
  }, [])

  // a new record (or a pause lifted) starts after the crate settles
  useEffect(() => {
    const el = audio.current
    if (!el) return
    setPaused(false)
    if (!el.paused) ramp(el, 0, 250, () => el.pause())
    if (!sound || !rec.preview) return
    const go = setTimeout(() => {
      el.src = rec.preview!
      el.volume = 0
      el.play().then(
        () => ramp(el, 0.85, 900),
        () => setPlaying(false),
      )
    }, 450)
    return () => clearTimeout(go)
  }, [rec, sound])

  const toggle = () => {
    const el = audio.current
    if (!el || !rec.preview) return
    if (!sound) return setSound(true)
    if (el.paused) {
      if (!el.src) el.src = rec.preview
      el.volume = 0
      void el.play().then(() => ramp(el, 0.85, 500))
      setPaused(false)
    } else {
      ramp(el, 0, 250, () => el.pause())
      setPaused(true)
    }
  }
  return { sound, playing, paused, toggle }
}

// the crate's own width (it lives in a side sheet or full screen) and the window's height
function useBox(ref: React.RefObject<HTMLElement | null>) {
  const [box, setBox] = useState(() => ({ w: Math.min(innerWidth - 32, 640), h: innerHeight }))
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: innerHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return box
}

export function MusicPage() {
  const close = useContext(CloseSheet)
  const records = music.records
  const [k, setK] = useState(() => Math.floor(records.length / 2))
  const [open, setOpen] = useState(false)
  // like the other pages it opens as a sheet at the right; it can go full screen
  const [wide, setWide] = useState(false)
  const root = useRef<HTMLElement>(null)
  const { w, h } = useBox(root)
  const phone = w < 520

  // sizes: the cover, the spine's thickness, how far the vinyl slides out
  const S = Math.round(wide ? Math.max(170, Math.min(w * 0.22, h * 0.36, 320)) : Math.min(w * 0.4, h * (phone ? 0.2 : 0.3), 240))
  const DS = Math.round(wide ? Math.min(380, w * 0.32) : Math.min(230, w * 0.5))
  const D = Math.round(S * 0.11)
  const OUT = S * 0.42
  const R = Math.max(w, 600) * 1.25

  const step = (n: number) => setK((i) => Math.max(0, Math.min(records.length - 1, i + n)))

  // keys: arrows move along the crate, Enter pulls out, Esc puts back first
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (open || wide) && !document.querySelector('dialog[open]')) {
        e.stopPropagation()
        if (open) setOpen(false)
        else setWide(false)
      } else if (!open && e.key === 'ArrowLeft') step(-1)
      else if (!open && e.key === 'ArrowRight') step(1)
      else if (!open && e.key === 'Enter' && (document.activeElement as HTMLElement | null)?.classList.contains('rec') !== true) setOpen(true)
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  })

  // the wheel and a swipe move along the crate
  const wheel = useRef({ acc: 0, t: 0 })
  const onWheel = (e: React.WheelEvent) => {
    if (open) return
    const now = performance.now()
    const wh = wheel.current
    if (now - wh.t > 260) wh.acc = 0
    wh.t = now
    wh.acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (Math.abs(wh.acc) > 45) {
      step(Math.sign(wh.acc))
      wh.acc = 0
    }
  }
  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  const onDown = (e: React.PointerEvent) => (drag.current = { x: e.clientX, moved: false })
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > D * 1.2) {
      step(dx < 0 ? 1 : -1)
      d.x = e.clientX
      d.moved = true
    }
  }
  const onUp = () => setTimeout(() => (drag.current = null), 0)

  const place = (i: number) => {
    let x: number
    if (i === k) x = -OUT / 2
    else if (i < k) x = -OUT / 2 - S / 2 - S * 0.06 - (k - 1 - i) * (D + 1) - D / 2
    else x = -OUT / 2 + S / 2 + OUT + S * 0.06 + (i - k - 1) * (D + 1) + D / 2
    const z = -(x * x) / (2 * R)
    const a = (-x / R) * (180 / Math.PI)
    return `translate3d(${x - S / 2}px, 0, ${z}px) rotateY(${a + (i === k ? 0 : -90)}deg)`
  }

  const r = records[k]
  const player = usePreview(r)
  const years = useMemo(() => {
    const ys = records.map((x) => x.year)
    const lo = Math.min(...ys)
    const hi = Math.max(...ys)
    return { lo, hi, all: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) }
  }, [records])
  const every = Math.ceil(years.all.length / (wide ? 16 : 7))

  return (
    <section
      ref={root}
      className={`sheet sheet--side sheet--music crate${wide ? ' sheet--wide crate--wide' : ''}${open ? ' crate--open' : ''}`}
      style={{ '--s': `${S}px`, '--d': `${D}px`, '--out': `${OUT}px`, '--ds': `${DS}px` } as CSSProperties}
      aria-label="Music"
    >
      <div className="crate__tools sheet__tools">
        <button onClick={() => setWide(!wide)} aria-label={wide ? 'Exit full screen' : 'Full screen'} title={wide ? 'Exit full screen' : 'Full screen'}>
          <svg viewBox="0 0 16 16" aria-hidden>
            {wide ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
          </svg>
        </button>
        <button onClick={close} aria-label="Close" title="Close (Esc)">
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>

      <div className="crate__shelf-view" aria-hidden={open}>
        <header className="crate__head">
          <p className="meta">misc</p>
          <h2>Music</h2>
          <p className="lead-in">{music.intro}</p>
        </header>

        <div className="crate__stage" onWheel={onWheel} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
          <div className="crate__world">
            <div className="crate__board" />
            <div className="crate__lip" />
            {records.map((rec, i) => (
              <button
                key={i}
                className={`rec${i === k ? ' rec--on' : ''}`}
                style={{ transform: place(i), zIndex: 100 - Math.abs(i - k) } as CSSProperties}
                aria-label={`${rec.title} by ${rec.artist}, ${rec.year}${i === k ? ' (open)' : ''}`}
                aria-current={i === k}
                onClick={() => {
                  if (drag.current?.moved) return
                  if (i === k) setOpen(true)
                  else setK(i)
                }}
              >
                <span className="rec__lift">
                  <span className="rec__disc">
                    <Vinyl rec={rec} spin={i === k && (player.playing || !rec.preview)} />
                  </span>
                  <span className="rec__face rec__front">
                    <Cover rec={rec} i={i} />
                  </span>
                  <span className="rec__face rec__back" style={{ background: rec.color }} />
                  <span className="rec__face rec__spine" style={{ background: rec.color, color: rec.ink ?? '#2b2925' }}>
                    <span className="rec__spine-no">{pad(i)}</span>
                    <span className="rec__spine-text">
                      <b>{rec.title}</b> {rec.artist}
                    </span>
                  </span>
                  <span className="rec__face rec__left" style={{ background: rec.color }} />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="crate__now">
          <button className="crate__arrow" onClick={() => step(-1)} disabled={k === 0} aria-label="Previous record">
            ←
          </button>
          <button className="crate__label" onClick={() => setOpen(true)}>
            <span className="crate__meta">
              № {pad(k)} · {r.year}
            </span>
            <span className="crate__title">{r.title}</span>
            <span className="crate__artist">{r.artist}</span>
          </button>
          <button className="crate__arrow" onClick={() => step(1)} disabled={k === records.length - 1} aria-label="Next record">
            →
          </button>
        </div>

        {r.preview && <NowPlaying rec={r} {...player} />}

        {/* a timeline of years: a tick for each record, the selected one marked */}
        <div className="crate__years">
          <div className="crate__bars">
            {years.all.map((y) => {
              const n = records.filter((x) => x.year === y).length
              return (
                <button
                  key={y}
                  className={`crate__year${y === r.year ? ' crate__year--on' : ''}`}
                  onClick={() => {
                    const i = records.findIndex((x) => x.year === y)
                    if (i >= 0) setK(i)
                  }}
                  disabled={!n}
                  aria-label={n ? `Records from ${y}` : undefined}
                  tabIndex={n ? 0 : -1}
                >
                  <span className="crate__bar" style={{ height: n ? 10 + n * 8 : 4 }} />
                  <span className="crate__ylabel">{(y - years.lo) % every === 0 ? (y % 100 === 0 || (y - years.lo) === 0 ? y : `’${String(y % 100).padStart(2, '0')}`) : ''}</span>
                </button>
              )
            })}
          </div>
          <p className="crate__hint">scroll or drag to browse · click a sleeve to pull it out</p>
        </div>
      </div>

      {open && (
        <span className="crate__zoom" aria-hidden>
          <Vinyl rec={r} spin />
        </span>
      )}
      {open && <Detail rec={r} i={k} onBack={() => setOpen(false)} player={player} />}
    </section>
  )
}

// A record pulled out: what it is, its tracks, the sleeve with the vinyl out.
type Player = ReturnType<typeof usePreview>

// what is playing, with a pause; with sound off, the way to turn it on
function NowPlaying({ rec, sound, playing, toggle }: { rec: Album } & Player) {
  const song = rec.tracks?.[0] ?? rec.title
  return (
    <button className={`now${playing ? ' now--on' : ''}`} onClick={toggle}>
      <span className="now__icon" aria-hidden>
        {!sound ? '♪' : playing ? <i /> : '▶'}
      </span>
      <span className="now__text">{!sound ? 'Turn sound on to hear a preview' : <>{playing ? 'Now playing' : 'Play preview'} · <b>{song}</b></>}</span>
    </button>
  )
}

function Detail({ rec, i, onBack, player }: { rec: Album; i: number; onBack: () => void; player: Player }) {
  return (
    <div className="crate__detail">
      <span className="crate__big-no" aria-hidden>
        {pad(i)}
      </span>
      <div className="detail__text">
        <button className="detail__back" onClick={onBack}>
          ← Back to the shelf
        </button>
        <p className="crate__meta">
          № {pad(i)} · {rec.year}
        </p>
        <p className="detail__artist">{rec.artist}</p>
        <h2 className="detail__title">{rec.title}</h2>
        {rec.blurb && <p className="detail__blurb">{rec.blurb}</p>}
        {rec.tracks && (
          <ol className="detail__tracks">
            {rec.tracks.map((t, n) => (
              <li key={n}>
                <span>{String(n + 1).padStart(2, '0')}</span>
                {t}
              </li>
            ))}
          </ol>
        )}
        {rec.preview && <NowPlaying rec={rec} {...player} />}
        {rec.link && (
          <a className="detail__play" href={rec.link.href} target="_blank" rel="noreferrer">
            {rec.link.label} ↗
          </a>
        )}
      </div>
      <div className="detail__art">
        <span className="detail__disc">
          <Vinyl rec={rec} spin />
        </span>
        <span className="detail__cover">
          <Cover rec={rec} i={i} />
        </span>
      </div>
    </div>
  )
}

function Vinyl({ rec, spin }: { rec: Album; spin?: boolean }) {
  return (
    <span className={`vinyl${spin ? ' vinyl--spin' : ''}`}>
      <span className="vinyl__label" style={{ background: rec.color, color: rec.ink ?? '#2b2925' }}>
        <span>{rec.title}</span>
      </span>
    </span>
  )
}

// The sleeve: the real cover if there is one, else a drawn placeholder in the
// record's colour, one of a few simple motifs.
function Cover({ rec, i }: { rec: Album; i: number }) {
  if (rec.cover) return <img className="cover" src={asset(rec.cover)} alt="" loading="lazy" draggable={false} />
  const ink = rec.ink ?? '#2b2925'
  const motif = i % 4
  return (
    <span className={`cover cover--m${motif}`} style={{ background: rec.color, color: ink, '--ink': ink } as CSSProperties}>
      <span className="cover__art" />
      <span className="cover__artist">{rec.artist}</span>
      <span className="cover__title">{rec.title}</span>
      <span className="cover__no">{pad(i)}</span>
    </span>
  )
}
