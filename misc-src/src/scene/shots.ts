import type { Route } from '../route'

// Where each object stands on the set, and the camera shot for each page.
// Units are metres; object positions are where they touch the desk or floor.
//
// Seen from the landing the set reads left to right: the guitar leaning on
// the desk's left end, the mug, the computer with the Switch docked beside
// it, the brick stack, and the CD player by the lamp in the right corner.
// On every page the camera puts its object in the left part of the picture,
// so the reading sheet can take the right.

export const SET = {
  deskTop: 0.76,
  // the desk stands against the wall
  wallZ: -0.33,
  monitor: [-0.25, 0.76, -0.14] as const,
  keyboard: [-0.25, 0.76, 0.19] as const,
  mouse: [0.02, 0.76, 0.21] as const,
  switchDock: [0.2, 0.76, -0.1] as const,
  lego: [0.44, 0.76, 0.22] as const,
  mug: [-0.6, 0.76, 0.22] as const,
  cdPlayer: [0.72, 0.76, -0.14] as const,
  // the mushroom lamp in the back right corner, books in front of it
  deskLamp: [0.98, 0.76, -0.2] as const,
  books: [0.95, 0.76, 0.16] as const,
  // on the floor, leaning on the desk's left end
  guitar: [-1.12, 0, 0.18] as const,
  // pulled out from the desk, in front of the computer, turned a little
  chair: [-0.12, 0, 0.78] as const,
}

type Frame = {
  position: [number, number, number]
  target: [number, number, number]
  // vertical field of view, degrees
  fov: number
  // metres across, at the target, that must stay in frame however narrow the screen
  fit?: number
  // where the target sits, as a fraction of the screen height from the top:
  // the lens shifts rather than the camera tilting, so a wall stays square
  top?: number
}

// A portrait phone gets its own framing: the object high in the picture,
// the reading sheet over the lower part.
export type Shot = Frame & { phone: Frame }

export const SHOTS: Record<Route, Shot> = {
  landing: {
    position: [0.1, 1.28, 3.3],
    target: [0.1, 1.12, -0.2],
    fov: 34,
    fit: 2.75,
    phone: { position: [0.0, 1.4, 4.6], target: [-0.05, 1.0, 0], fov: 50, fit: 2.6, top: 0.45 },
  },
  games: {
    // the computer and the Switch together, the screen showing the console's menu
    position: [0.22, 1.28, 2.45],
    target: [0.22, 1.03, -0.12],
    fov: 26,
    phone: { position: [-0.08, 1.24, 1.7], target: [-0.08, 1.02, -0.12], fov: 46, fit: 0.95, top: 0.24 },
  },
  lego: {
    position: [0.6, 1.12, 1.25],
    target: [0.6, 0.81, 0.2],
    fov: 24,
    phone: { position: [0.44, 1.06, 0.86], target: [0.44, 0.8, 0.2], fov: 44, fit: 0.32, top: 0.24 },
  },
  music: {
    position: [0.6, 1.02, 1.1],
    target: [0.88, 0.88, -0.13],
    fov: 24,
    phone: { position: [0.74, 1.0, 0.9], target: [0.74, 0.87, -0.13], fov: 44, fit: 0.36, top: 0.24 },
  },
  guitar: {
    position: [-0.5, 0.95, 3.2],
    target: [-0.5, 0.58, 0.1],
    fov: 28,
    phone: { position: [-1.0, 0.85, 2.3], target: [-1.0, 0.58, 0.15], fov: 44, fit: 0.8, top: 0.26 },
  },
}

// Where a first visit to the landing opens, before the click: high and to the
// front left, the whole set small in the middle of the cove, the screen still
// dark (after henryheffernan.com's opening).
const INTRO_FRAME: Frame = { position: [-2.4, 2.4, 5.6], target: [0.1, 0.95, 0.0], fov: 40 }
export const INTRO: Shot = { ...INTRO_FRAME, phone: { ...INTRO_FRAME, target: [0.2, 0.62, 0.1], fov: 62, fit: 4.2 } }
