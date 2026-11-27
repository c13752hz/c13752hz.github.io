import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import { LABELS, pathOf, type Page, type Route } from '../route'
import { SET } from './shots'

// The hand-written tags hanging off the objects on the wide shot. They live
// in the page's own DOM (so they are real links in tab order) and a tracker
// inside the canvas moves them onto their objects every frame. drei's <Html>
// is not used here: it rebuilds its React root when the canvas connects its
// events, and a label that does not re-render after that comes up empty.

type TagRoute = Page

const ANCHORS: Record<TagRoute, readonly [number, number, number]> = {
  // over the Switch's dock, which is the way into the games page
  games: [SET.switchDock[0], SET.switchDock[1] + 0.24, SET.switchDock[2]],
  lego: [SET.lego[0], SET.lego[1] + 0.14, SET.lego[2]],
  music: [SET.cdPlayer[0], SET.cdPlayer[1] + 0.3, SET.cdPlayer[2]],
  // above the guitar's headstock, which rests against the desk's end
  guitar: [SET.guitar[0] + 0.27, 1.12, SET.guitar[2]],
}

const els = new Map<TagRoute, HTMLAnchorElement>()

export function hoverTag(route: Route, on: boolean) {
  if (route !== 'landing') els.get(route)?.classList.toggle('tag--hover', on)
}

export function TagTracker() {
  const { camera, size } = useThree()
  const v = useMemo(() => new Vector3(), [])
  useFrame(() => {
    // On a narrow screen tags can land on each other: a tag that would
    // overlap one already placed moves up above it.
    const placed: { l: number; r: number; t: number; b: number }[] = []
    for (const [route, el] of els) {
      v.set(...ANCHORS[route]).project(camera)
      const x = ((v.x + 1) / 2) * size.width
      let y = ((1 - v.y) / 2) * size.height
      const w = (el.lastElementChild as HTMLElement).offsetWidth
      const h = el.offsetHeight
      for (const p of placed) {
        if (x - w / 2 < p.r && x + w / 2 > p.l && y - h < p.b && y > p.t) y = p.t - 4
      }
      placed.push({ l: x - w / 2, r: x + w / 2, t: y - h, b: y })
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
      el.style.visibility = 'visible'
    }
  })
  return null
}

export function Tags({ route, go }: { route: Route | 'intro'; go: (r: Route) => void }) {
  return (
    <div className={`tags${route === 'landing' ? '' : ' tags--hidden'}`}>
      {(Object.keys(ANCHORS) as TagRoute[]).map((r) => (
        <a
          key={r}
          ref={(el) => {
            if (el) els.set(r, el)
            else els.delete(r)
          }}
          className="tag"
          href={pathOf(r)}
          tabIndex={route === 'landing' ? 0 : -1}
          onClick={(e) => {
            e.preventDefault()
            go(r)
          }}
        >
          <span>{LABELS[r]}</span>
        </a>
      ))}
    </div>
  )
}
