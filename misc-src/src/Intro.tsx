import { useProgress } from '@react-three/drei'
import { useEffect, useRef, useState } from 'react'
import { site } from './content/site'

// The room before the lights go on: the name, a progress bar that always
// moves, and a line saying what is being set up. Once the scene is in, one
// button turns the lights (and the record) on and the camera walks in.
// index.html shows the same card, static, while the script itself downloads,
// so the page is never blank.

const STEPS: [number, string][] = [
  [0, 'Setting up the desk…'],
  [18, 'Booting the computer…'],
  [36, 'Docking the Switch…'],
  [54, 'Stacking the bricks…'],
  [72, 'Tuning the guitar…'],
  [90, 'Spinning up the CD…'],
]
const SLOW_MS = 10000
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

type Props = { ready: boolean; failed: boolean; onEnter: () => void }

export function Intro({ ready, failed, onEnter }: Props) {
  const { active, progress } = useProgress()
  const loaded = ready && !active
  // The bar eases towards the real progress and creeps on its own while a
  // big file downloads, so it never sits still or jumps back.
  const [shown, setShown] = useState(0)
  const live = useRef({ loaded, progress })
  live.current = { loaded, progress }
  useEffect(() => {
    const id = setInterval(() => {
      const { loaded, progress } = live.current
      setShown((s) => {
        if (loaded) return Math.min(100, s + Math.max(4, (100 - s) * 0.35))
        const real = Math.min(progress, 97)
        const creep = s < 85 ? s + 0.25 : s
        return Math.max(s, s + (real - s) * 0.2, creep)
      })
    }, 80)
    return () => clearInterval(id)
  }, [])
  const done = shown >= 99.5

  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), SLOW_MS)
    return () => clearTimeout(id)
  }, [])

  const [out, setOut] = useState(false)
  const [gone, setGone] = useState(false)
  const enter = () => {
    onEnter()
    setOut(true)
    setTimeout(() => setGone(true), still ? 300 : 1000)
  }

  if (gone) return null
  const step = [...STEPS].reverse().find(([at]) => shown >= at)![1]
  return (
    <div className={out ? 'intro intro--out' : 'intro'}>
      <div className="intro__box">
        <h1 className="intro__title">{site.short}'s desk</h1>
        <p className="intro__sub">{site.caption}</p>

        {failed ? (
          <>
            <p className="intro__status">
              {"This browser can't show the 3D room."}
            </p>
            <a className="intro__go" href={site.home}>
              {'Back to the homepage'}
            </a>
          </>
        ) : done ? (
          <>
            <button className="intro__go" autoFocus disabled={out} onClick={enter}>
              {'Turn on the lights'} <span aria-hidden>→</span>
            </button>
          </>
        ) : (
          <>
            <div className="intro__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown)} aria-label="Loading">
              <span className="intro__fill" style={{ width: `${shown}%` }} />
            </div>
            <p className="intro__status">
              <span>{step}</span>
              <span className="intro__pct">{Math.round(shown)}%</span>
            </p>
            {slow && (
              <p className="intro__hint">
                {'Still loading — the 3D room takes a moment on slower connections.'}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
