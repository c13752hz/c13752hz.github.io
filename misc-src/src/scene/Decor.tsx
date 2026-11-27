import { RoundedBox, useGLTF, useTexture } from '@react-three/drei'
import { useLayoutEffect, useMemo } from 'react'
import { Mesh, SRGBColorSpace, type MeshStandardMaterial, type Object3D } from 'three'
import { paintTexture } from './look'
import { SET } from './shots'

// The wall behind the desk, dressed like a Seoul study corner: two white
// floating shelves with a leafy plant, a cream vase, a vintage camera and a
// framed print; two real 19th-century botanical plates pinned under them; and
// a wooden pegboard with a succulent and desk tools. The plants, vase and camera are Poly Haven scans and the
// plates are Cleveland Museum of Art open-access scans, all CC0
// (public/models/CREDITS.md, public/art/CREDITS.md).

const M = `${import.meta.env.BASE_URL}models/`
const ART = `${import.meta.env.BASE_URL}art/`
const W = SET.wallZ

export function Decor() {
  return (
    <>
      {/* the long shelf at the left, over the computer */}
      <Shelf x={-0.32} y={1.56} w={1.1} />
      <Model url={`${M}potted_plant_02/potted_plant_02.gltf`} position={[-0.68, 1.585, W + 0.13]} scale={0.42} rotationY={0.5} />
      <Model url={`${M}ceramic_vase_02/ceramic_vase_02.gltf`} position={[-0.28, 1.585, W + 0.11]} scale={0.62} />
      <Frame src="botanical_2.jpg" position={[0.03, 1.585, W + 0.06]} size={[0.17, 0.24]} lean />
      {/* the short shelf at the right, higher */}
      <Shelf x={0.86} y={1.66} w={0.66} />
      <Model url={`${M}Camera_01/Camera_01.gltf`} position={[0.72, 1.685, W + 0.09]} rotationY={-0.35} />
      <Frame src="botanical_6.jpg" position={[1.04, 1.685, W + 0.06]} size={[0.15, 0.19]} lean />

      {/* plates pinned to the wall, under the left shelf */}
      <Pinned src="botanical_1.jpg" position={[-0.82, 1.3, W]} w={0.15} r={0.03} />
      <Pinned src="botanical_3.jpg" position={[-0.64, 1.33, W]} w={0.15} r={-0.025} />
      <Pinned src="botanical_5.jpg" position={[0.24, 1.26, W]} w={0.12} r={-0.04} />

      <Pegboard position={[0.86, 1.22, W]} />
      <Skirting />
    </>
  )
}

function Model({ url, position, rotationY = 0, scale = 1 }: { url: string; position: [number, number, number]; rotationY?: number; scale?: number }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => scene.clone(), [scene])
  useShadows(obj)
  return <primitive object={obj} position={position} rotation-y={rotationY} scale={scale} />
}

export function useShadows(obj: Object3D) {
  useLayoutEffect(() => {
    obj.traverse((m) => {
      if (m instanceof Mesh && !(m.material as MeshStandardMaterial).transparent) {
        m.castShadow = true
        m.receiveShadow = true
      }
    })
  }, [obj])
}

const white = { color: '#f6f3ed', roughness: 0.45 }

// A white floating shelf on two slim brackets.
function Shelf({ x, y, w }: { x: number; y: number; w: number }) {
  const d = 0.2
  return (
    <group position={[x, y, W + d / 2]}>
      <RoundedBox args={[w, 0.025, d]} radius={0.004} smoothness={2} position={[0, 0.0125, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...white} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (w / 2 - 0.12), 0, -d / 2]}>
          <mesh position={[0, -0.002, d * 0.4]} castShadow>
            <boxGeometry args={[0.018, 0.006, d * 0.8]} />
            <meshStandardMaterial color="#ece8e0" roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[0, -0.07, 0.004]} castShadow>
            <boxGeometry args={[0.018, 0.14, 0.006]} />
            <meshStandardMaterial color="#ece8e0" roughness={0.4} metalness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function useArt(src: string) {
  const t = useTexture(ART + src)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

// A plate in a thin light-oak frame with a white mat, standing on a shelf and
// leaning back on the wall.
function Frame({ src, position, size, lean }: { src: string; position: [number, number, number]; size: [number, number]; lean?: boolean }) {
  const tex = useArt(src)
  const [w, h] = size
  const b = 0.012
  const mat = 0.022
  return (
    <group position={position} rotation-x={lean ? -0.12 : 0}>
      <group position={[0, h / 2 + b, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w + 2 * b, h + 2 * b, 0.016]} />
          <meshStandardMaterial color="#d6b98f" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.0082]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial color="#fbf9f4" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.0086]}>
          <planeGeometry args={[w - 2 * mat, h - 2 * mat]} />
          <meshStandardMaterial map={tex} roughness={0.85} />
        </mesh>
        {/* the glass over it */}
        <mesh position={[0, 0, 0.0092]}>
          <planeGeometry args={[w, h]} />
          <meshPhysicalMaterial transparent opacity={0.08} roughness={0.05} clearcoat={1} color="#ffffff" depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

// A plate pinned straight to the wall with a round pin, its paper a little
// lifted off the plaster so it throws a soft shadow.
function Pinned({ src, position, w, r }: { src: string; position: [number, number, number]; w: number; r: number }) {
  const tex = useArt(src)
  const img = tex.image as HTMLImageElement
  const h = (w * img.height) / img.width
  return (
    <group position={[position[0], position[1], position[2] + 0.006]} rotation-z={r}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, 0.0008]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      <mesh position={[0, h / 2 - 0.014, 0.003]} castShadow>
        <sphereGeometry args={[0.0055, 16, 10]} />
        <meshPhysicalMaterial color="#e7c7c2" roughness={0.3} clearcoat={1} />
      </mesh>
    </group>
  )
}

// A natural wood pegboard, warm against the cream wall: a little shelf with a
// succulent, a pencil cup, scissors and a ruler on pegs, and a peg rod of
// washi tape.
const PEG = { w: 0.6, h: 0.44, t: 0.012 }
function Pegboard({ position }: { position: [number, number, number] }) {
  const map = useMemo(() => {
    const px = 1000
    const S = px / PEG.w
    const t = paintTexture(px, Math.round(PEG.h * S), (g) => {
      const W2 = px
      const H2 = Math.round(PEG.h * S)
      g.fillStyle = '#c99d6e'
      g.fillRect(0, 0, W2, H2)
      // soft birch grain running across
      for (let i = 0; i < 140; i++) {
        const y = Math.random() * H2
        g.strokeStyle = `rgba(${Math.random() < 0.5 ? '120, 80, 45' : '235, 200, 155'}, ${0.08 + Math.random() * 0.12})`
        g.lineWidth = 1 + Math.random() * 3
        g.beginPath()
        g.moveTo(0, y)
        g.bezierCurveTo(W2 / 3, y + (Math.random() - 0.5) * 14, (2 * W2) / 3, y + (Math.random() - 0.5) * 14, W2, y + (Math.random() - 0.5) * 10)
        g.stroke()
      }
      // the holes, every 4 cm
      const step = 0.04 * S
      for (let x = step / 2 + 4; x < W2; x += step)
        for (let y = step / 2 + 2; y < H2; y += step) {
          g.fillStyle = '#4a3726'
          g.beginPath()
          g.arc(x, y, 0.0035 * S, 0, Math.PI * 2)
          g.fill()
        }
    })
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  const birch = { color: '#d9b88c', roughness: 0.7 }
  const peg = (x: number, y: number, l = 0.03) => (
    <mesh key={`${x},${y}`} position={[x, y, l / 2]} rotation-x={Math.PI / 2} castShadow>
      <cylinderGeometry args={[0.003, 0.003, l, 8]} />
      <meshStandardMaterial color="#e9e4dc" metalness={0.6} roughness={0.35} />
    </mesh>
  )
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0, PEG.t / 2 + 0.008]}>
        <boxGeometry args={[PEG.w, PEG.h, PEG.t]} />
        <meshStandardMaterial attach="material-0" {...birch} />
        <meshStandardMaterial attach="material-1" {...birch} />
        <meshStandardMaterial attach="material-2" {...birch} />
        <meshStandardMaterial attach="material-3" {...birch} />
        <meshStandardMaterial attach="material-4" map={map} roughness={0.75} />
        <meshStandardMaterial attach="material-5" {...birch} />
      </mesh>
      <group position={[0, 0, PEG.t + 0.008]}>
        {/* the little shelf, upper left, with a succulent and a candle */}
        <group position={[-0.15, 0.08, 0]}>
          <RoundedBox args={[0.24, 0.012, 0.075]} radius={0.003} smoothness={2} position={[0, 0, 0.0375]} castShadow receiveShadow>
            <meshStandardMaterial {...birch} />
          </RoundedBox>
          <Model url={`${M}potted_plant_04/potted_plant_04.gltf`} position={[-0.055, 0.006, 0.038]} scale={0.5} rotationY={0.6} />
          <mesh position={[0.06, 0.006 + 0.025, 0.035]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.05, 32]} />
            <meshStandardMaterial color="#f1ebe0" roughness={0.6} />
          </mesh>
          <mesh position={[0.06, 0.057, 0.035]}>
            <cylinderGeometry args={[0.0215, 0.0215, 0.003, 32]} />
            <meshStandardMaterial color="#f7f2ea" roughness={0.9} />
          </mesh>
        </group>
        {/* a white ceramic pencil cup in a wire holder, pencils in it */}
        <group position={[-0.15, -0.12, 0]}>
          <mesh position={[0, 0, 0.032]} castShadow>
            <cylinderGeometry args={[0.03, 0.028, 0.08, 32]} />
            <meshPhysicalMaterial color="#f4f1ea" roughness={0.3} clearcoat={0.5} />
          </mesh>
          {['#d8b04a', '#3f5a48', '#c4664a', '#d8b04a'].map((c, i) => (
            <mesh key={i} position={[(i - 1.5) * 0.012, 0.06 + (i % 2) * 0.012, 0.032 + ((i % 3) - 1) * 0.008]} rotation-z={(i - 1.5) * 0.08} castShadow>
              <cylinderGeometry args={[0.0035, 0.0035, 0.13, 6]} />
              <meshStandardMaterial color={c} roughness={0.6} />
            </mesh>
          ))}
          {peg(-0.02, 0.03, 0.03)}
          {peg(0.02, 0.03, 0.03)}
        </group>
        {/* scissors hanging from a peg */}
        <group position={[0.04, 0.1, 0.006]} rotation-z={0.05}>
          {peg(0, 0.0, 0.02)}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.016, -0.02, 0]} castShadow>
              <torusGeometry args={[0.014, 0.004, 10, 28]} />
              <meshStandardMaterial color="#c9a46c" roughness={0.5} />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.004, -0.085, 0.001 * s]} rotation-z={s * 0.08} castShadow>
              <boxGeometry args={[0.008, 0.1, 0.0015]} />
              <meshStandardMaterial color="#d9dcde" metalness={0.5} roughness={0.35} />
            </mesh>
          ))}
        </group>
        {/* a wooden ruler on a peg */}
        <group position={[0.12, 0.06, 0.003]}>
          {peg(0, 0.0, 0.015)}
          <mesh position={[0, -0.14, 0]} castShadow>
            <boxGeometry args={[0.028, 0.3, 0.003]} />
            <meshStandardMaterial color="#e8cfa4" roughness={0.6} />
          </mesh>
        </group>
        {/* a rod of washi tape */}
        <group position={[0.2, -0.1, 0]}>
          <mesh position={[0.0, 0, 0.025]} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.004, 0.004, 0.14, 8]} />
            <meshStandardMaterial color="#e9e4dc" metalness={0.6} roughness={0.35} />
          </mesh>
          {peg(-0.06, 0, 0.025)}
          {peg(0.06, 0, 0.025)}
          {['#a9b89a', '#e7c9a5', '#d9897a'].map((c, i) => (
            <mesh key={c} position={[(i - 1) * 0.036, 0, 0.025]} rotation-z={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.022, 0.022, 0.016, 32]} />
              <meshStandardMaterial color={c} roughness={0.8} />
            </mesh>
          ))}
        </group>
        {/* a small notepad clipped on, upper right */}
        <group position={[0.2, 0.1, 0.003]} rotation-z={-0.04}>
          <mesh castShadow>
            <boxGeometry args={[0.1, 0.13, 0.004]} />
            <meshStandardMaterial color="#fbf8f1" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0.004]}>
            <boxGeometry args={[0.04, 0.015, 0.006]} />
            <meshStandardMaterial color="#3f5a48" roughness={0.5} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

// A white skirting board where the wall meets the floor.
function Skirting() {
  return (
    <mesh position={[0, 0.045, W + 0.008]} receiveShadow castShadow>
      <boxGeometry args={[12, 0.09, 0.016]} />
      <meshStandardMaterial color="#f4f1eb" roughness={0.4} />
    </mesh>
  )
}

useGLTF.preload(`${M}potted_plant_02/potted_plant_02.gltf`)
useGLTF.preload(`${M}ceramic_vase_02/ceramic_vase_02.gltf`)
useGLTF.preload(`${M}Camera_01/Camera_01.gltf`)
useGLTF.preload(`${M}potted_plant_04/potted_plant_04.gltf`)
