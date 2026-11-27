import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CanvasTexture,
  CatmullRomCurve3,
  ExtrudeGeometry,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  TubeGeometry,
  Vector3,
  type Group,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { games } from '../content/misc'
import { site } from '../content/site'
import type { Route } from '../route'
import { C, grainTexture, paintTexture, spruceTexture, woodTexture } from './look'
import { SET } from './shots'

// The objects that are this desk's pages, all modelled here in code:
// a computer (monitor, keyboard, mouse), a Switch in its dock wired to the
// computer, a small stack of bricks, a standing CD player and an acoustic
// guitar leaning on the desk's end. Proportions are true to life except the
// bricks, which are twice real size so they read from across the set.

// Surface detail shared by every object: a broad blotch that varies the
// gloss a little, and a fine tooth used as a bump map. Made once, on first use.
let blotchTex: Texture | null = null
let toothTex: Texture | null = null
const blotch = () => (blotchTex ??= grainTexture(256, 9, 22, 0.86, 0.14))
const tooth = () => {
  if (!toothTex) {
    toothTex = grainTexture(256, 3, 1.6, 0.5, 0.5)
    toothTex.repeat.set(18, 18)
  }
  return toothTex
}

// Satin plastic: a soft sheen from a thin clear coat over an eggshell tooth,
// the gloss varying slightly across the surface. `matte` drops the coat.
function plastic(color: string, rough = 0.5, matte = false) {
  return new MeshPhysicalMaterial({
    color,
    roughness: rough,
    roughnessMap: blotch(),
    bumpMap: tooth(),
    bumpScale: matte ? 0.16 : 0.07,
    clearcoat: matte ? 0 : 0.3,
    clearcoatRoughness: 0.38,
    envMapIntensity: 0.9,
  })
}

// ---------------------------------------------------------------- computer

// An all-in-one desktop in the 24-inch, green way: a thin flat slab whose
// face is white glass round the screen over a pale-green chin, a deeper
// green back, and a bent-plate stand in green-tinted aluminium. No logo.
const MON = { w: 0.54, h: 0.33, d: 0.012, bezel: 0.012, chin: 0.012, standH: 0.15 }
// the coloured strip under the glass
const CHIN = 0.064
const GREEN = { chin: '#c5dcc0', back: '#6f9c7c', metal: '#d3e3d1', glass: '#f4f3ee' }
// the screen's picture is drawn on a canvas this many pixels across
const SCREEN_PX = 1280

export function Computer({ route, on }: { route: Route; on: boolean }) {
  const tex = useScreen(route)
  const back = useMemo(() => plastic(GREEN.back, 0.35), [])
  const sw = MON.w - 2 * MON.bezel
  const sh = MON.h - 2 * MON.bezel - MON.chin
  const metal = <meshStandardMaterial color={GREEN.metal} metalness={0.35} roughness={0.42} />
  const bottom = MON.standH - CHIN
  const z0 = -MON.d / 2
  return (
    <group>
      {/* the stand: one bent plate, a foot on the desk rising at a slant to the back */}
      <RoundedBox args={[0.15, 0.006, 0.15]} radius={0.0025} smoothness={2} position={[0, 0.003, -0.07]} castShadow receiveShadow>
        {metal}
      </RoundedBox>
      <mesh position={[0, 0.13, -0.1]} rotation-x={-0.2} castShadow>
        <boxGeometry args={[0.15, 0.26, 0.006]} />
        {metal}
      </mesh>
      <group position={[0, bottom, 0]}>
        {/* the slab: green back and edges */}
        <RoundedBox args={[MON.w, MON.h + CHIN, MON.d]} radius={0.004} smoothness={3} position={[0, (MON.h + CHIN) / 2, z0]} castShadow receiveShadow material={back} />
        {/* the face: pale green chin and the white glass above it */}
        <mesh position={[0, CHIN / 2, 0.0004]}>
          <planeGeometry args={[MON.w - 0.004, CHIN]} />
          <meshPhysicalMaterial color={GREEN.chin} roughness={0.32} clearcoat={0.6} clearcoatRoughness={0.2} />
        </mesh>
        <mesh position={[0, CHIN + MON.h / 2 - 0.001, 0.0004]}>
          <planeGeometry args={[MON.w - 0.004, MON.h - 0.002]} />
          <meshPhysicalMaterial color={GREEN.glass} roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
        {/* the screen: dark when off, the picture glowing through when on */}
        <mesh position={[0, CHIN + MON.h / 2 + MON.chin / 2, 0.0009]}>
          <planeGeometry args={[sw, sh]} />
          <meshPhysicalMaterial
            color="#0c0c0d"
            roughness={0.5}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive="#ffffff"
            emissiveMap={tex}
            emissiveIntensity={on ? 0.92 : 0}
          />
        </mesh>
        {/* two sticky notes on the glass's lower corner */}
        <mesh position={[MON.w / 2 - 0.032, CHIN + 0.04, 0.0016]} rotation-z={-0.08}>
          <planeGeometry args={[0.046, 0.046]} />
          <meshStandardMaterial color="#f3dc7a" roughness={0.9} />
        </mesh>
        <mesh position={[MON.w / 2 - 0.066, CHIN + 0.032, 0.0019]} rotation-z={0.1}>
          <planeGeometry args={[0.042, 0.042]} />
          <meshStandardMaterial color="#efb2c2" roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

// A slim wireless keyboard: a thin wedge of green-tinted aluminium with low
// white keys, a half-height function row along the top.
export function Keyboard() {
  const keyMat = useMemo(() => plastic('#fbfbf8', 0.45), [])
  const keyGeo = useMemo(() => new RoundedBoxGeometry(0.0205, 0.004, 0.019, 2, 0.0018), [])
  const pitch = 0.0235
  const rowZ = 0.0225
  const keys: [number, number, number, number][] = [] // x, z, width in keys, depth scale
  for (let i = 0; i < 14; i++) keys.push([(i - 6.5) * pitch, -2.5 * rowZ + 0.005, 1, 0.5])
  for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) keys.push([(i - 6.5) * pitch, (row - 1.5) * rowZ, 1, 1])
  // the bottom row: three keys, the space bar, three keys
  for (const i of [0, 1, 2, 10, 11, 12, 13]) keys.push([(i - 6.5) * pitch, 2.5 * rowZ, 1, 1])
  keys.push([(6 - 6.5) * pitch, 2.5 * rowZ, 7, 1])
  const tilt = 0.035
  return (
    <group rotation-x={tilt}>
      <RoundedBox args={[0.345, 0.006, 0.15]} radius={0.0028} smoothness={3} position={[0, 0.006, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={GREEN.metal} metalness={0.35} roughness={0.4} />
      </RoundedBox>
      {keys.map(([x, z, n, dz], i) => (
        <mesh key={i} geometry={keyGeo} material={keyMat} position={[x, 0.0095, z]} scale={[n === 1 ? 1 : (n * pitch - 0.003) / 0.0205, 1, dz]} castShadow />
      ))}
    </group>
  )
}

// A low, long wireless mouse: a white glossy shell on a green-tinted base.
export function Mouse() {
  return (
    <group>
      <RoundedBox args={[0.054, 0.004, 0.106]} radius={0.0019} smoothness={3} position={[0, 0.002, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={GREEN.metal} metalness={0.35} roughness={0.42} />
      </RoundedBox>
      <mesh position={[0, 0.004, 0]} scale={[0.027, 0.011, 0.053]} castShadow>
        <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#fbfbf9" roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} />
      </mesh>
    </group>
  )
}

// The screen's picture: a title card like a slide on the landing, and the
// console's home menu once the Switch is the page (it is wired to the computer).
function useScreen(route: Route) {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = SCREEN_PX
    canvas.height = Math.round(SCREEN_PX * ((MON.h - 2 * MON.bezel - MON.chin) / (MON.w - 2 * MON.bezel)))
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 8
    return tex
  }, [])
  const [fonts, setFonts] = useState(0)
  const covers = useCovers(() => setFonts((n) => n + 1))
  useEffect(() => {
    // web fonts arrive after the first draw; draw again once they are in
    void document.fonts.ready.then(() => setFonts((n) => n + 1))
  }, [])
  useEffect(() => {
    const canvas = tex.image as HTMLCanvasElement
    const g = canvas.getContext('2d')!
    if (route === 'games') drawHome(g, canvas.width, canvas.height, covers)
    else drawTitle(g, canvas.width, canvas.height)
    tex.needsUpdate = true
  }, [route, fonts, tex, covers])
  return tex
}

// game covers, loaded once; the screen redraws as each arrives
function useCovers(onLoad: () => void) {
  return useMemo(() => {
    const map = new Map<string, HTMLImageElement>()
    for (const game of games.list) {
      if (!game.img) continue
      const img = new Image()
      img.onload = onLoad
      img.src = import.meta.env.BASE_URL + game.img
      map.set(game.img, img)
    }
    return map
  }, [])
}

function drawTitle(g: CanvasRenderingContext2D, w: number, h: number) {
  const bg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7)
  bg.addColorStop(0, '#f6f2ea')
  bg.addColorStop(1, '#e7e1d5')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  g.fillStyle = '#76726a'
  g.font = 'italic 56px Newsreader, Georgia, serif'
  g.fillText("Hello, I'm", w / 2, h * 0.3)
  g.fillStyle = '#3b3a37'
  g.font = '300 168px Jost, system-ui, sans-serif'
  g.fillText(site.short, w / 2, h * 0.56)
  g.fillStyle = '#55524c'
  g.font = '400 54px Jost, system-ui, sans-serif'
  g.fillText(site.caption, w / 2, h * 0.7)
  g.fillStyle = '#8a857b'
  g.font = '36px "Courier Prime", "Courier New", monospace'
  g.fillText(site.place, w / 2, h * 0.82)
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

// A console home menu, in the spirit of one: a row of game tiles, the first
// selected, round shortcut buttons under them, the time in the corner.
function drawHome(g: CanvasRenderingContext2D, w: number, h: number, covers: Map<string, HTMLImageElement>) {
  g.fillStyle = '#ebebeb'
  g.fillRect(0, 0, w, h)
  // top bar: a profile dot at the left, the time at the right
  g.fillStyle = '#f2a1b5'
  g.beginPath()
  g.arc(70, 62, 30, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#3a3a3a'
  g.font = '500 34px Jost, system-ui, sans-serif'
  g.textAlign = 'right'
  g.textBaseline = 'middle'
  g.fillText(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), w - 60, 62)

  const list = games.list.slice(0, 5)
  const tile = w * 0.205
  const gap = w * 0.022
  const x0 = (w - (list.length * tile + (list.length - 1) * gap)) / 2
  const y0 = h * 0.22
  list.forEach((game, i) => {
    const x = x0 + i * (tile + gap)
    if (i === 0) {
      g.strokeStyle = '#32c3d6'
      g.lineWidth = 10
      roundRect(g, x - 9, y0 - 9, tile + 18, tile + 18, 14)
      g.stroke()
    }
    g.save()
    roundRect(g, x, y0, tile, tile, 8)
    g.clip()
    const img = game.img ? covers.get(game.img) : undefined
    if (img?.complete && img.naturalWidth) g.drawImage(img, x, y0, tile, tile)
    else {
      g.fillStyle = game.color ?? '#9aa0a6'
      g.fillRect(x, y0, tile, tile)
      g.fillStyle = 'rgba(255,255,255,0.95)'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = '500 30px Jost, system-ui, sans-serif'
      wrap(g, game.title, x + tile / 2, y0 + tile / 2, tile - 30, 36)
    }
    g.restore()
  })
  // the selected game's name above its tile
  if (list[0]) {
    g.fillStyle = '#32a9bd'
    g.textAlign = 'left'
    g.textBaseline = 'alphabetic'
    g.font = '500 30px Jost, system-ui, sans-serif'
    g.fillText(list[0].title, x0, y0 - 26)
  }
  // round shortcut buttons
  const by = y0 + tile + h * 0.16
  const icons = ['#e5534b', '#f0b429', '#3fb27f', '#4a90d9', '#9b6bd3', '#7a7a7a']
  icons.forEach((c, i) => {
    const cx = w / 2 + (i - (icons.length - 1) / 2) * 96
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(cx, by, 34, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = c
    g.beginPath()
    g.arc(cx, by, 14, 0, Math.PI * 2)
    g.fill()
  })
  g.fillStyle = '#d2d2d2'
  g.fillRect(50, h - 70, w - 100, 2)
}

function wrap(g: CanvasRenderingContext2D, text: string, cx: number, cy: number, maxW: number, lh: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (g.measureText(next).width > maxW && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  lines.push(line)
  lines.forEach((l, i) => g.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh))
}

// ------------------------------------------------------------------ switch

// The console sits low in its dock, the top of its screen showing; the two
// controllers stand proud of the dock on either side.
const SW = { tabW: 0.173, tabH: 0.102, tabD: 0.014, joyW: 0.036, dockW: 0.175, dockH: 0.105, dockD: 0.052, sink: 0.058 }

export function SwitchDock({ on }: { on: boolean }) {
  // the white OLED dock, with neon red and blue Joy-Con
  const dock = useMemo(() => plastic('#f3f1ec', 0.6, true), [])
  const black = useMemo(() => plastic('#141416', 0.35), [])
  const red = useMemo(() => plastic('#ef4a4a', 0.5), [])
  const blue = useMemo(() => plastic('#1fb0e4', 0.5), [])
  const z = 0.004 // the console's slot, a little in front of the dock's middle
  const y = SW.sink + SW.tabH / 2
  const jx = SW.tabW / 2 + SW.joyW / 2
  return (
    <group>
      <RoundedBox args={[SW.dockW, SW.dockH, SW.dockD]} radius={0.008} smoothness={3} position={[0, SW.dockH / 2, 0]} castShadow receiveShadow material={dock} />
      {/* the console: dark screen above the dock's front */}
      <RoundedBox args={[SW.tabW, SW.tabH, SW.tabD]} radius={0.004} smoothness={2} position={[0, y, z]} castShadow material={black} />
      <mesh position={[0, y + 0.004, z + SW.tabD / 2 + 0.0004]}>
        <planeGeometry args={[SW.tabW - 0.02, SW.tabH - 0.022]} />
        <meshStandardMaterial color="#0b0b0c" roughness={0.08} />
      </mesh>
      {/* the controllers, each with a stick and four buttons */}
      {[
        { x: -jx, mat: red, stickY: 0.13, padY: 0.098 },
        { x: jx, mat: blue, stickY: 0.098, padY: 0.13 },
      ].map(({ x, mat, stickY, padY }) => (
        <group key={x} position={[x, y, z]}>
          <RoundedBox args={[SW.joyW, SW.tabH, 0.028]} radius={0.011} smoothness={4} castShadow material={mat} />
          <group position={[0, -y, 0.0145]}>
            <mesh position={[0, stickY, 0.002]} rotation-x={Math.PI / 2} castShadow material={black}>
              <cylinderGeometry args={[0.0075, 0.008, 0.006, 20]} />
            </mesh>
            {[
              [0, 0.008],
              [0, -0.008],
              [0.008, 0],
              [-0.008, 0],
            ].map(([dx, dy], i) => (
              <mesh key={i} position={[dx, padY + dy, 0.0005]} rotation-x={Math.PI / 2} material={black}>
                <cylinderGeometry args={[0.0032, 0.0032, 0.003, 14]} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      {/* the dock's light, on while it is connected */}
      <mesh position={[SW.dockW / 2 - 0.016, 0.008, SW.dockD / 2 + 0.0004]}>
        <planeGeometry args={[0.006, 0.0018]} />
        <meshStandardMaterial color="#1a1a1a" emissive="#5df08a" emissiveIntensity={on ? 1.6 : 0} />
      </mesh>
    </group>
  )
}

// The cable from the back of the dock, across the desk, up the monitor's
// neck. Drawn in world coordinates from the two objects' positions.
export function Cable() {
  const geo = useMemo(() => {
    const [dx, , dz] = SET.switchDock
    const [mx, , mz] = SET.monitor
    const top = SET.deskTop + 0.0035
    const pts = [
      new Vector3(dx - 0.01, SET.deskTop + 0.03, dz - 0.028),
      new Vector3(dx - 0.03, top, dz - 0.09),
      new Vector3((dx + mx) / 2, top, mz - 0.11),
      new Vector3(mx + 0.06, top, mz - 0.07),
      new Vector3(mx + 0.012, SET.deskTop + 0.05, mz - 0.042),
    ]
    return new TubeGeometry(new CatmullRomCurve3(pts), 80, 0.0028, 8)
  }, [])
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color="#1b1b1c" roughness={0.6} />
    </mesh>
  )
}

// ------------------------------------------------------------------ bricks

const U = 0.02 // one stud's pitch, at two and a half times real size
const HB = 0.024 // one brick's height
const BRICK = {
  red: '#c91a09',
  white: '#f2f2ee',
  blue: '#0055bf',
  yellow: '#f2cd37',
  green: '#237841',
  orange: '#fe8a18',
}

type Brick = { w: number; l: number; color: string; x: number; level: number; z: number; rot?: number }

// a little tower, studs aligned, and two loose bricks beside it
const STACK: Brick[] = [
  { w: 2, l: 4, color: BRICK.red, x: 0, level: 0, z: 0 },
  { w: 2, l: 4, color: BRICK.white, x: 0, level: 1, z: 0, rot: Math.PI / 2 },
  { w: 2, l: 2, color: BRICK.blue, x: U, level: 2, z: 0 },
  { w: 2, l: 3, color: BRICK.yellow, x: -U / 2, level: 2, z: -U, rot: Math.PI / 2 },
  { w: 1, l: 2, color: BRICK.green, x: U * 1.5, level: 3, z: 0 },
  { w: 2, l: 4, color: BRICK.yellow, x: 0.105, level: 0, z: 0.035, rot: 0.55 },
  { w: 2, l: 2, color: BRICK.orange, x: -0.085, level: 0, z: 0.05, rot: -0.35 },
  { w: 1, l: 4, color: BRICK.blue, x: 0.025, level: 0, z: 0.095, rot: 1.75 },
]

export function BrickStack() {
  const mats = useMemo(() => {
    const m = new Map<string, MeshPhysicalMaterial>()
    for (const c of Object.values(BRICK)) m.set(c, new MeshPhysicalMaterial({ color: c, roughness: 0.3, roughnessMap: blotch(), clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1 }))
    return m
  }, [])
  return (
    <group>
      {STACK.map((b, i) => (
        <group key={i} position={[b.x, b.level * HB, b.z]} rotation-y={b.rot ?? 0}>
          <RoundedBox args={[b.w * U - 0.0004, HB, b.l * U - 0.0004]} radius={0.0012} smoothness={2} position={[0, HB / 2, 0]} castShadow receiveShadow material={mats.get(b.color)} />
          {Array.from({ length: b.w * b.l }, (_, k) => {
            const sx = (k % b.w) + 0.5 - b.w / 2
            const sz = Math.floor(k / b.w) + 0.5 - b.l / 2
            return (
              <mesh key={k} position={[sx * U, HB + 0.0021, sz * U]} castShadow material={mats.get(b.color)}>
                <cylinderGeometry args={[0.006, 0.006, 0.0042, 20]} />
              </mesh>
            )
          })}
        </group>
      ))}
    </group>
  )
}

// --------------------------------------------------------------- CD player

// A square player that stands on the desk with the disc out on its face,
// over a round speaker grille. The disc spins while the playlist is open.
export function CdPlayer({ playing }: { playing: boolean }) {
  const disc = useRef<Group>(null)
  const speed = useRef(0)
  useFrame((_, dt) => {
    const k = Math.min(dt, 0.05)
    speed.current = MathUtils.damp(speed.current, playing ? 7 : 0, 1.5, k)
    if (disc.current) disc.current.rotation.z -= speed.current * k
  })
  const shell = useMemo(() => plastic(C.shell, 0.42), [])
  // a speaker grille: rows of small holes in a warm grey disc
  const grille = useMemo(
    () =>
      paintTexture(512, 512, (g) => {
        g.fillStyle = '#d6cfc2'
        g.fillRect(0, 0, 512, 512)
        g.fillStyle = '#8f877a'
        for (let y = 8; y < 512; y += 16)
          for (let x = (y / 16) % 2 ? 16 : 8; x < 512; x += 16) {
            g.beginPath()
            g.arc(x, y, 3.6, 0, Math.PI * 2)
            g.fill()
          }
      }),
    [],
  )
  // a CD's face: silver, banded with soft spectral colour round the hub
  const discMap = useMemo(
    () =>
      paintTexture(512, 512, (g) => {
        const grad = g.createConicGradient(0.6, 256, 256)
        ;['#dfe6ee', '#f2d9e6', '#e6eef9', '#dff3ea', '#f6f0d9', '#e9dff6', '#dfe6ee'].forEach((c, i, a) => grad.addColorStop(i / (a.length - 1), c))
        g.fillStyle = grad
        g.fillRect(0, 0, 512, 512)
        // fine concentric tracks
        g.strokeStyle = 'rgba(255,255,255,0.18)'
        for (let r = 120; r < 256; r += 3) {
          g.lineWidth = 1
          g.beginPath()
          g.arc(256, 256, r, 0, Math.PI * 2)
          g.stroke()
        }
        // the clear ring inside the data area
        g.fillStyle = 'rgba(200,205,210,0.9)'
        g.beginPath()
        g.arc(256, 256, 118, 0, Math.PI * 2)
        g.fill()
      }),
    [],
  )
  const labelMap = useMemo(
    () =>
      paintTexture(512, 512, (g) => {
        g.fillStyle = '#f3efe5'
        g.fillRect(0, 0, 512, 512)
        g.strokeStyle = '#8fbcb2'
        g.lineWidth = 34
        g.beginPath()
        g.arc(256, 256, 196, 0, Math.PI * 2)
        g.stroke()
        g.fillStyle = '#2f2b26'
        g.textAlign = 'center'
        g.font = '500 58px Jost, system-ui, sans-serif'
        g.fillText('misc mix', 256, 160)
        g.font = '36px "Courier Prime", monospace'
        g.fillStyle = '#7a766e'
        g.fillText('vol. 1', 256, 400)
      }),
    [],
  )
  const S = 0.19
  const D = 0.045
  const cy = 0.022 + S / 2
  return (
    <group>
      {/* a low plinth it stands on */}
      <RoundedBox args={[0.13, 0.022, 0.06]} radius={0.004} smoothness={2} position={[0, 0.011, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={C.shellDark} roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[S, S, D]} radius={0.014} smoothness={4} position={[0, cy, 0]} castShadow receiveShadow material={shell} />
      {/* the grille behind the disc */}
      <mesh position={[0, cy, D / 2 + 0.0004]}>
        <circleGeometry args={[0.074, 64]} />
        <meshStandardMaterial map={grille} bumpMap={grille} bumpScale={1.5} roughness={0.8} />
      </mesh>
      {/* two buttons on top and a play light */}
      {[-0.03, 0.0].map((x) => (
        <mesh key={x} position={[x, cy + S / 2 + 0.002, 0]} castShadow>
          <boxGeometry args={[0.018, 0.005, 0.012]} />
          <meshStandardMaterial color={C.graphite} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[S / 2 - 0.02, cy - S / 2 + 0.016, D / 2 + 0.0006]}>
        <circleGeometry args={[0.0022, 12]} />
        <meshStandardMaterial color="#333" emissive="#ffb35a" emissiveIntensity={playing ? 2 : 0} />
      </mesh>
      <group ref={disc} position={[0, cy, D / 2 + 0.006]}>
        {/* the playing side: silver with the rainbow a CD throws in the light */}
        <mesh position={[0, 0, 0.0002]}>
          <circleGeometry args={[0.06, 96]} />
          <meshPhysicalMaterial map={discMap} metalness={0.85} roughness={0.18} iridescence={0.6} iridescenceIOR={1.6} clearcoat={1} clearcoatRoughness={0.05} />
        </mesh>
        {/* the printed label: cream, a purple band, a title */}
        <mesh position={[0, 0, 0.0008]}>
          <circleGeometry args={[0.032, 64]} />
          <meshStandardMaterial map={labelMap} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.002]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.0075, 0.0075, 0.004, 24]} />
          <meshStandardMaterial color="#cfcfca" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

// ------------------------------------------------------------------ guitar

// An acoustic guitar standing on the floor, its neck resting on the desk's
// edge. Built facing +z with the bottom of the body at the origin.
const G = { depth: 0.085, nut: 0.92, saddle: 0.123, boardEnd: 0.4 }

export function Guitar() {
  const body = useMemo(() => {
    const s = new Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(0.12, 0, 0.19, 0.04, 0.19, 0.13)
    s.bezierCurveTo(0.19, 0.21, 0.12, 0.23, 0.12, 0.28)
    s.bezierCurveTo(0.12, 0.32, 0.15, 0.34, 0.15, 0.39)
    s.bezierCurveTo(0.15, 0.45, 0.08, 0.48, 0, 0.48)
    s.bezierCurveTo(-0.08, 0.48, -0.15, 0.45, -0.15, 0.39)
    s.bezierCurveTo(-0.15, 0.34, -0.12, 0.32, -0.12, 0.28)
    s.bezierCurveTo(-0.12, 0.23, -0.19, 0.21, -0.19, 0.13)
    s.bezierCurveTo(-0.19, 0.04, -0.12, 0, 0, 0)
    const geo = new ExtrudeGeometry(s, { depth: G.depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 3, curveSegments: 40 })
    geo.translate(0, 0, -G.depth / 2)
    return geo
  }, [])
  // a gloss-lacquered spruce top over mahogany: grain under a hard clear coat
  const spruce = useMemo(() => {
    const map = spruceTexture()
    map.repeat.set(2.4, 1.1)
    map.wrapS = map.wrapT = RepeatWrapping
    return new MeshPhysicalMaterial({ map, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1 })
  }, [])
  const mahogany = useMemo(() => {
    const map = woodTexture(512, 512, '#6e3a1c', 31)
    return new MeshPhysicalMaterial({ map, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 })
  }, [])
  const ebony = useMemo(() => {
    const map = woodTexture(256, 512, '#2a1c14', 41)
    return new MeshStandardMaterial({ map, roughness: 0.55 })
  }, [])
  const metal = useMemo(() => new MeshStandardMaterial({ color: '#d9d4c8', metalness: 1, roughness: 0.3 }), [])
  const tuner = useMemo(() => new MeshStandardMaterial({ color: '#9a9284', metalness: 0.8, roughness: 0.35 }), [])
  const front = G.depth / 2 + 0.004
  const boardZ = front + 0.006
  const frets = useMemo(() => {
    const L = G.nut - G.saddle
    const out: number[] = []
    for (let n = 1; n < 30; n++) {
      const y = G.nut - L * (1 - 2 ** (-n / 12))
      if (y < G.boardEnd + 0.01) break
      out.push(y)
    }
    return out
  }, [])
  const strings = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const a = new Vector3((i - 2.5) * 0.0108, G.saddle, front + 0.008)
        const b = new Vector3((i - 2.5) * 0.0072, G.nut, boardZ + 0.004)
        const mid = a.clone().add(b).multiplyScalar(0.5)
        return { mid, len: a.distanceTo(b), rot: Math.atan2(a.x - b.x, b.y - a.y) }
      }),
    [front, boardZ],
  )
  return (
    <group position={[0, 0.004, 0]}>
      <mesh geometry={body} material={[spruce, mahogany]} castShadow receiveShadow />
      {/* sound hole and rosette */}
      <mesh position={[0, 0.335, front + 0.0004]}>
        <circleGeometry args={[0.043, 48]} />
        <meshStandardMaterial color="#160f0a" roughness={1} />
      </mesh>
      <mesh position={[0, 0.335, front + 0.0003]}>
        <ringGeometry args={[0.047, 0.054, 64]} />
        <meshStandardMaterial color="#3d2615" roughness={0.6} />
      </mesh>
      {/* bridge and saddle */}
      <mesh position={[0, G.saddle - 0.004, front + 0.003]} material={ebony} castShadow>
        <boxGeometry args={[0.1, 0.016, 0.006]} />
      </mesh>
      <mesh position={[0, G.saddle, front + 0.007]}>
        <boxGeometry args={[0.07, 0.002, 0.003]} />
        <meshStandardMaterial color="#f1ece0" />
      </mesh>
      {/* neck, fretboard, frets, nut */}
      <mesh position={[0, (G.nut + 0.45) / 2, front - 0.008]} material={mahogany} castShadow>
        <boxGeometry args={[0.046, G.nut - 0.45, 0.024]} />
      </mesh>
      <mesh position={[0, (G.nut + G.boardEnd) / 2, boardZ]} material={ebony} castShadow>
        <boxGeometry args={[0.046, G.nut - G.boardEnd, 0.005]} />
      </mesh>
      {frets.map((y) => (
        <mesh key={y} position={[0, y, boardZ + 0.003]} material={metal}>
          <boxGeometry args={[0.046, 0.0016, 0.0014]} />
        </mesh>
      ))}
      <mesh position={[0, G.nut, boardZ + 0.003]}>
        <boxGeometry args={[0.046, 0.004, 0.005]} />
        <meshStandardMaterial color="#f1ece0" />
      </mesh>
      {/* headstock, tipped back, with three tuners a side */}
      <group position={[0, G.nut, front - 0.004]} rotation-x={-0.22}>
        <mesh position={[0, 0.09, 0]} material={mahogany} castShadow>
          <boxGeometry args={[0.074, 0.18, 0.016]} />
        </mesh>
        {/* the face of the headstock, veneered dark like the fretboard */}
        <mesh position={[0, 0.09, 0.0084]} material={ebony}>
          <planeGeometry args={[0.072, 0.178]} />
        </mesh>
        {[-1, 1].flatMap((side) =>
          [0.045, 0.09, 0.135].map((y) => (
            <group key={`${side}${y}`} position={[side * 0.044, y, -0.002]}>
              <mesh rotation-z={Math.PI / 2} material={metal}>
                <cylinderGeometry args={[0.003, 0.003, 0.018, 10]} />
              </mesh>
              <mesh position={[side * 0.013, 0, 0]} material={tuner} castShadow>
                <boxGeometry args={[0.011, 0.012, 0.004]} />
              </mesh>
            </group>
          )),
        )}
      </group>
      {strings.map((s, i) => (
        <mesh key={i} position={s.mid} rotation-z={s.rot} material={metal}>
          <cylinderGeometry args={[0.0005 + i * 0.00008, 0.0005 + i * 0.00008, s.len, 5]} />
        </mesh>
      ))}
    </group>
  )
}
