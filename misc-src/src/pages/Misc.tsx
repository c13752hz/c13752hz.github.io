import { createContext, useContext, useEffect, useState } from 'react'
import { games, guitar, lego, type Link } from '../content/misc'
import { LABELS, type Page } from '../route'
import { PhotoViewer, type Photo } from './Pages'
import { setMusicDucked } from '../sound'

// The reading layer of each page: a sheet of real text at the right of the
// shot, once the camera has walked up to the object. 3D gets you there; you
// read on paper. Content comes from src/content/misc.ts.

const asset = (path: string) => (/^(https?:)?\/\//.test(path) ? path : import.meta.env.BASE_URL + path)

// App hands the sheets the way back to the whole desk.
export const CloseSheet = createContext<() => void>(() => {})

function Sheet({ page, intro, children }: { page: Page; intro: string; children: React.ReactNode }) {
  const close = useContext(CloseSheet)
  const [wide, setWide] = useState(false)
  // Esc shrinks a full-screen sheet first; App's Esc (back to the desk) only
  // hears it once the sheet is back at the side.
  useEffect(() => {
    if (!wide) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
      e.stopPropagation()
      setWide(false)
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [wide])
  return (
    <article className={`sheet sheet--side sheet--${page}${wide ? ' sheet--wide' : ''}`}>
      <div className="sheet__tools">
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
      <div className="sheet__body">
        <p className="meta">misc</p>
        <h2>{LABELS[page]}</h2>
        <p className="lead-in">{intro}</p>
        {children}
      </div>
    </article>
  )
}

function Out({ link }: { link: Link }) {
  return (
    <a className="out" href={link.href} target="_blank" rel="noreferrer">
      {link.label} ↗
    </a>
  )
}

export function LegoPage() {
  const [at, setAt] = useState<number | null>(null)
  const photos: Photo[] = lego.builds.map((b) => ({ src: b.img && asset(b.img), full: (b.full ?? b.img) && asset(b.full ?? b.img!), caption: b.title }))
  return (
    <Sheet page="lego" intro={lego.intro}>
      <ul className="builds">
        {lego.builds.map((b, i) => (
          <li key={i}>
            <button className="build__pic" onClick={() => b.img && setAt(i)} disabled={!b.img} aria-label={b.title}>
              {b.img ? <img src={asset(b.img)} alt={b.title} loading="lazy" /> : <span className="placeholder">photo</span>}
            </button>
            <h3>{b.title}</h3>
            {b.meta && <p className="meta">{b.meta}</p>}
            {b.note && <p className="note">{b.note}</p>}
          </li>
        ))}
      </ul>
      {at !== null && <PhotoViewer photos={photos} at={at} setAt={setAt} />}
    </Sheet>
  )
}

// one clip at a time: starting one pauses whichever was playing, and the
// jazz in the room goes quiet until no clip is playing
function onClipPlay(e: React.SyntheticEvent<HTMLVideoElement>) {
  document.querySelectorAll('video').forEach((v) => v !== e.currentTarget && v.pause())
  setMusicDucked(true)
}
function onClipStop() {
  const playing = [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended)
  if (!playing) setMusicDucked(false)
}

export function GuitarPage() {
  // leaving the page stops the clips; bring the music back
  useEffect(() => () => setMusicDucked(false), [])
  return (
    <Sheet page="guitar" intro={guitar.intro}>
      <ol className="entries">
        {guitar.pieces.map((p, i) => (
          <li key={i} className={p.video ? 'entry--video' : undefined}>
            {p.video ? (
              // loads only when played, so a dozen clips cost nothing up front
              <video className="entry__video" src={asset(p.video)} poster={p.img && asset(p.img)} controls preload="none" playsInline onPlay={onClipPlay} onPause={onClipStop} onEnded={onClipStop} />
            ) : (
              p.img && <img className="entry__pic" src={asset(p.img)} alt="" loading="lazy" />
            )}
            <div>
              <h3>{p.title}</h3>
              {p.date && <p className="meta">{p.date}</p>}
              {p.note && <p className="note">{p.note}</p>}
              {p.link && <Out link={p.link} />}
            </div>
          </li>
        ))}
      </ol>
    </Sheet>
  )
}

export function GamesPage() {
  return (
    <Sheet page="games" intro={games.intro}>
      <ul className="games">
        {games.list.map((g, i) => (
          <li key={i}>
            {g.img ? (
              <img className="games__cover" src={asset(g.img)} alt="" loading="lazy" />
            ) : (
              <span className="games__cover" style={{ background: g.color ?? '#9aa0a6' }} aria-hidden />
            )}
            <div>
              <h3>{g.title}</h3>
              {g.hours && <p className="meta">{g.hours}</p>}
              {g.note && <p className="note">{g.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      {games.extras && games.extras.length > 0 && (
        <>
          <h3 className="sub">{'Also'}</h3>
          <ul className="extras">
            {games.extras.map((e, i) => (
              <li key={i}>
                <strong>{e.title}</strong>
                {e.note && <span> — {e.note}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      {games.friendCode && <p className="meta friend">Friend code · {games.friendCode}</p>}
    </Sheet>
  )
}
