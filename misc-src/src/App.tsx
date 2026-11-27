import { Canvas } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { NeutralToneMapping } from 'three'
import { Grade } from './scene/Grade'
import { Grain } from './Grain'
import { Intro } from './Intro'
import { site } from './content/site'
import { SoundToggle } from './pages/Pages'
import { CloseSheet, GamesPage, GuitarPage, LegoPage } from './pages/Misc'
import { MusicPage } from './pages/Crate'
import { lightsOn, setMusicFocus } from './sound'
import { LABELS, PAGES, pathOf, useRoute, type Route } from './route'
import { CameraRig } from './scene/CameraRig'
import { INTRO, SHOTS } from './scene/shots'
import { Studio } from './scene/Studio'
import { TagTracker, Tags } from './scene/Tags'

// ?still skips the opening, for screenshots and for anyone linking straight in
const still = new URLSearchParams(location.search).has('still')

// Without WebGL there is no room to walk into; the opening says so and links home.
const webgl = (() => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
})()

export default function App() {
  const [route, go] = useRoute()
  const [firstShot] = useState(() => SHOTS[route].position)
  const [ready, setReady] = useState(false)
  // Until the lights go on the camera waits on a wide shot; then it walks in.
  const [begun, setBegun] = useState(still)

  // the record opens up when you walk over to the CD player
  useEffect(() => setMusicFocus(route === 'music'), [route])

  // Esc steps back from an object to the whole set (an open photo closes first).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('dialog[open]') && go('landing')
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <>
      {webgl && (
      <Canvas
        shadows="variance"
        dpr={[1, 2]}
        gl={{ toneMapping: NeutralToneMapping, preserveDrawingBuffer: still }}
        camera={{ position: begun ? firstShot : INTRO.position, fov: 38, near: 0.05, far: 60 }}
        onCreated={() => requestAnimationFrame(() => setReady(true))}
        className={ready ? 'stage stage--ready' : 'stage'}
      >
        <Studio route={route} go={go} begun={begun} />
        <CameraRig route={route} intro={!begun} />
        <TagTracker />
        <Grade />
      </Canvas>
      )}
      <Tags route={begun ? route : 'intro'} go={go} />
      {!still && (
        <Intro
          ready={ready}
          failed={!webgl}
          onEnter={() => {
            lightsOn()
            setBegun(true)
          }}
        />
      )}
      {/* the title on the screen is drawn in the scene; its words live here for readers and search */}
      {route === 'landing' && (
        <header className="sr-only">
          <h1>{site.name}</h1>
          <p>{site.caption}</p>
        </header>
      )}
      {/* the way back to the academic homepage, on the landing */}
      {begun && route === 'landing' && (
        <a className="home" href={site.home}>
          ← {'Homepage'}
        </a>
      )}
      {/* a line of narration once the camera has walked in: the things are doors */}
      {begun && route === 'landing' && <Hint />}
      {/* the settings in the corner, once the set is lit */}
      {begun && (
        <div className="settings">
          <SoundToggle />
        </div>
      )}

      {route !== 'landing' && (
        <nav className="nav">
          <span className="nav__start">
            <a href={site.home} className="nav__mark">
              {site.name}
            </a>
            <a href={pathOf('landing')} onClick={link(go, 'landing')} className="nav__desk">
              misc
            </a>
          </span>
          <span className="nav__links">
            {PAGES.map((p) => (
              <a key={p} href={pathOf(p)} onClick={link(go, p)} aria-current={p === route ? 'page' : undefined}>
                {LABELS[p]}
              </a>
            ))}
          </span>
        </nav>
      )}

      {/* keyed by route so each page's sheet re-runs its entrance */}
      <main className="reading" key={route}>
        <CloseSheet.Provider value={() => go('landing')}>
          {route === 'lego' && <LegoPage />}
          {route === 'guitar' && <GuitarPage />}
          {route === 'music' && <MusicPage />}
          {route === 'games' && <GamesPage />}
        </CloseSheet.Provider>
      </main>
      <Grain />
    </>
  )
}

function link(go: (r: Route) => void, route: Route) {
  return (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    go(route)
  }
}

// A short line at the bottom, once per visit: shown after the walk-in, gone
// after a few seconds or as soon as you open something.
function Hint() {
  const [seen] = useState(() => {
    try {
      return sessionStorage.getItem('misc-hint') === '1'
    } catch {
      return false
    }
  })
  const [phase, setPhase] = useState<'wait' | 'in' | 'out'>('wait')
  useEffect(() => {
    if (seen) return
    const a = setTimeout(() => setPhase('in'), still ? 600 : 4300)
    const b = setTimeout(() => setPhase('out'), still ? 6000 : 10500)
    try {
      sessionStorage.setItem('misc-hint', '1')
    } catch {
      /* private mode: show it again next time, no harm */
    }
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [seen])
  if (seen || phase === 'wait') return null
  return (
    <p className={`hint${phase === 'out' ? ' hint--out' : ''}`} role="status">
      <span className="hint__dot" aria-hidden />
      Everything with a tag is clickable. Pick something on the desk to take a closer look.
    </p>
  )
}
