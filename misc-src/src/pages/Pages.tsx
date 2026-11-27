import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { onSoundChange, setSound, soundOn } from '../sound'

// Pieces shared by the reading pages: the photo viewer, and the two settings
// in the corner.

export type Photo = { src?: string; full?: string; caption?: string }

// A photo, whole, over the dimmed set. Arrows or a swipe step through the
// others; Esc, the button or a click outside closes it.
export function PhotoViewer({ photos, at, setAt }: { photos: Photo[]; at: number; setAt: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const swipe = useRef(0)
  const photo = photos[at]
  const src = photo.full ?? photo.src
  // the print comes up once it is decoded, so the card never opens empty and then jumps to size
  const [shown, setShown] = useState<string>()
  const step = (d: number) => photos.length > 1 && setAt((at + d + photos.length) % photos.length)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label={photo.caption}
      onClose={() => setAt(null)}
      onClick={(e) => e.target === e.currentTarget && Math.abs(e.clientX - swipe.current) < 10 && ref.current!.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      onPointerDown={(e) => (swipe.current = e.clientX)}
      onPointerUp={(e) => {
        const dx = e.clientX - swipe.current
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
      }}
    >
      <figure key={src} className={shown === src ? 'is-shown' : undefined}>
        <img
          src={src}
          alt={photo.caption ?? ''}
          onLoad={(e) => e.currentTarget.decode().catch(() => {}).then(() => setShown(src))}
          onError={() => setShown(src)}
        />
        <figcaption>
          {photos.length > 1 && <button onClick={() => step(-1)} aria-label="Previous photo">←</button>}
          <span>{photo.caption}</span>
          {photos.length > 1 && <button onClick={() => step(1)} aria-label="Next photo">→</button>}
        </figcaption>
      </figure>
      <button className="viewer__close" onClick={() => ref.current!.close()} aria-label="Close">
        ×
      </button>
    </dialog>
  )
}

export function SoundToggle() {
  const on = useSyncExternalStore(onSoundChange, soundOn)
  return (
    <button className="sound" aria-pressed={on} onClick={() => setSound(!on)}>
      Sound {on ? 'on' : 'off'}
    </button>
  )
}

