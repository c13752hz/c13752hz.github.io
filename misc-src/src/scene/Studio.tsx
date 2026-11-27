import { ContactShadows, Environment, Lightformer, RoundedBox, useTexture } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Suspense, useMemo, useRef, type ReactNode } from 'react'
import { MathUtils, RepeatWrapping, SRGBColorSpace, Vector2, type Group, type Texture } from 'three'
import type { Route } from '../route'
import { Chair } from './Chair'
import { Decor } from './Decor'
import { BrickStack, Cable, CdPlayer, Computer, Guitar, Keyboard, Mouse, SwitchDock } from './Hobbies'
import { C, paintTexture } from './look'
import { Props } from './Props'
import { SET } from './shots'
import { hoverTag } from './Tags'

// The set: a cream study corner in soft warm light, one light-oak desk against
// the wall, and the things on and around it that are the site's pages. Wall, desk, rug and
// chair wear photo-scanned surfaces from Poly Haven (CC0, see public/tex/CREDITS.md).

const TEX = `${import.meta.env.BASE_URL}tex/`
// repeat a set of scanned maps, the colour map (if any) in sRGB
export function tiled(maps: Texture[], x: number, y: number, colorFirst = true) {
  maps.forEach((t, i) => {
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(x, y)
    t.anisotropy = 8
    if (i === 0 && colorFirst) t.colorSpace = SRGBColorSpace
  })
  return maps
}

type Props = {
  route: Route
  go: (r: Route) => void
  begun: boolean
}

export function Studio({ route, go, begun }: Props) {
  return (
    <Suspense fallback={null}>
      <color attach="background" args={[C.cove]} />
      <fog attach="fog" args={[C.cove, 8, 20]} />
      {/* Soft, warm room light: a broad key from the upper left with soft
          shadows, a warm sky fill, and the lamp's glow (Props). */}
      <hemisphereLight args={['#fffaf2', '#e8dccb', 0.7]} />
      <directionalLight
        position={[-2.2, 3.4, 2.6]}
        intensity={1.7}
        color="#fff0dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-radius={14}
        shadow-blurSamples={24}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.5}
        shadow-camera-far={10}
      />
      {/* a bright room seen only in reflections and soft fill */}
      <Environment files={`${import.meta.env.BASE_URL}env/studio_small_08.hdr`} resolution={256} environmentIntensity={0.42}>
        <Lightformer form="rect" intensity={1.4} position={[-4, 2.5, 1]} rotation-y={Math.PI / 2} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={1} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#eef6f4" position={[4, 2, 1]} rotation-y={-Math.PI / 2} scale={[3, 4, 1]} />
      </Environment>

      <Cove />
      <Desk />
      <Decor />
      {/* contact shadows seat the objects on the desk and the set on the floor */}
      <ContactShadows position={[0.15, SET.deskTop + 0.001, 0.1]} scale={[1.9, 0.8]} far={0.25} blur={1.8} opacity={0.35} resolution={1024} frames={1} color="#6b5a48" />
      <ContactShadows position={[0.1, 0.012, -0.3]} scale={9} far={1.2} blur={2.6} opacity={0.25} resolution={512} frames={1} color="#6b5a48" />

      {/* the computer is the screen for the Switch, so it opens that page too */}
      <Prop route="games" go={go} position={SET.monitor} rotationY={0.06}>
        <Computer route={route} on={begun} />
      </Prop>
      <group position={SET.keyboard} rotation-y={0.04}>
        <Keyboard />
      </group>
      <group position={SET.mouse} rotation-y={-0.15}>
        <Mouse />
      </group>
      <Prop route="games" go={go} position={SET.switchDock} rotationY={-0.28}>
        <SwitchDock on={begun} />
      </Prop>
      <Cable />

      <Prop route="lego" go={go} position={SET.lego} rotationY={-0.3}>
        <BrickStack />
      </Prop>

      <Prop route="music" go={go} position={SET.cdPlayer} rotationY={-0.38}>
        <CdPlayer playing={route === 'music'} />
      </Prop>

      {/* leaning on the desk's left end: tipped towards the desk, turned a little to the camera */}
      <Prop route="guitar" go={go} position={SET.guitar}>
        <group rotation-z={-0.255}>
          <group rotation-y={0.32}>
            <Guitar />
          </group>
        </group>
      </Prop>

      <group position={SET.chair} rotation={[0, 0.18, 0]}>
        <Chair />
      </group>
      <Props />
    </Suspense>
  )
}

// A scanned colour map screened with a cream wash: the same grain, paler.
function bleach(raw: Texture, wash: string, x: number, y: number) {
  const img = raw.image as HTMLImageElement
  const t = paintTexture(img.width, img.height, (g) => {
    g.drawImage(img, 0, 0)
    g.globalCompositeOperation = 'screen'
    g.fillStyle = wash
    g.fillRect(0, 0, img.width, img.height)
  })
  tiled([t], x, y)
  return t
}

function Cove() {
  // painted plaster: a scanned surface's relief and gloss, tinted cream
  const [nor, rough] = tiled(useTexture([`${TEX}beige_wall_001_nor_gl.jpg`, `${TEX}beige_wall_001_Rough.jpg`]), 6, 3, false)
  // a light oak laminate floor, scanned
  const [rawFloor, fnor, frough] = tiled(useTexture([`${TEX}floor_diffuse.jpg`, `${TEX}floor_nor_gl.jpg`, `${TEX}floor_rough.jpg`]), 5, 4)
  const floor = [useMemo(() => bleach(rawFloor, 'rgba(255, 236, 210, 0.38)', 5, 4), [rawFloor]), fnor, frough]
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, SET.wallZ + 5]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial map={floor[0]} color="#fff4e6" normalMap={floor[1]} roughnessMap={floor[2]} roughness={0.9} envMapIntensity={0.5} />
      </mesh>
      <mesh position={[0, 2.5, SET.wallZ]} receiveShadow>
        <planeGeometry args={[12, 5]} />
        <meshStandardMaterial color={C.cove} roughness={1} roughnessMap={rough} normalMap={nor} normalScale={new Vector2(0.5, 0.5)} envMapIntensity={0.25} />
      </mesh>
    </group>
  )
}

// A light oak desk in the Seoul-study way: a thick top with softly rounded
// edges, two slim cream legs at the left and a white drawer unit at the right.
const DESK = { w: 1.9, d: 0.8, t: 0.032 }

function Desk() {
  const top = SET.deskTop
  // oak veneer, scanned: colour, relief and gloss, under a matte oil finish
  const [raw, wnor, wrough] = tiled(useTexture([`${TEX}oak_diff.jpg`, `${TEX}oak_nor_gl.jpg`, `${TEX}oak_rough.jpg`]), 1.6, 0.9)
  // bleached a little, for a pale white-oak top
  const wood = useMemo(() => bleach(raw, 'rgba(255, 238, 214, 0.5)', 1.6, 0.9), [raw])
  const oak = <meshPhysicalMaterial map={wood} color="#ffffff" normalMap={wnor} roughnessMap={wrough} roughness={0.85} clearcoat={0.2} clearcoatRoughness={0.4} envMapIntensity={0.8} />
  const lacquer = <meshPhysicalMaterial color="#f3eee5" roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.25} />
  const under = top - DESK.t
  return (
    <group position={[0.15, 0, 0.1]}>
      <RoundedBox args={[DESK.w, DESK.t, DESK.d]} radius={0.014} smoothness={4} position={[0, top - DESK.t / 2, 0]} castShadow receiveShadow>
        {oak}
      </RoundedBox>
      {/* the apron under the top, cream, with one drawer front in the middle */}
      <RoundedBox args={[DESK.w - 0.14, 0.06, DESK.d - 0.14]} radius={0.01} smoothness={3} position={[0, under - 0.03, 0]} castShadow receiveShadow>
        {lacquer}
      </RoundedBox>
      <group position={[0.1, under - 0.03, DESK.d / 2 - 0.07]}>
        <mesh position={[0, 0, 0.001]}>
          <boxGeometry args={[0.5, 0.044, 0.002]} />
          <meshStandardMaterial color="#e8e1d5" roughness={0.5} />
        </mesh>
        {/* a little round oak knob */}
        <mesh position={[0, 0, 0.012]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.011, 0.011, 0.016, 24]} />
          {oak}
        </mesh>
      </group>
      {/* two round legs at the left, tapering a little to the floor */}
      {[-1, 1].map((sz) => (
        <mesh key={sz} position={[-(DESK.w / 2 - 0.1), under / 2, sz * (DESK.d / 2 - 0.09)]} castShadow>
          <cylinderGeometry args={[0.024, 0.018, under, 32]} />
          {lacquer}
        </mesh>
      ))}
      {/* and a white five-drawer unit under the right end */}
      <DrawerUnit position={[DESK.w / 2 - 0.25, 0, -0.02]} h={under - 0.004} />
    </group>
  )
}

// Five drawers in a white case, each with a finger slot cut along its top.
function DrawerUnit({ position, h }: { position: [number, number, number]; h: number }) {
  const w = 0.4
  const d = 0.62
  const n = 5
  const gap = 0.006
  const dh = (h - 0.02) / n
  const white = <meshPhysicalMaterial color="#f5f2ec" roughness={0.4} clearcoat={0.3} clearcoatRoughness={0.3} />
  return (
    <group position={position}>
      <RoundedBox args={[w, h, d]} radius={0.004} smoothness={2} position={[0, h / 2, 0]} castShadow receiveShadow>
        {white}
      </RoundedBox>
      {Array.from({ length: n }, (_, i) => {
        const y = 0.01 + dh * i + dh / 2
        return (
          <group key={i} position={[0, y, d / 2 + 0.004]}>
            <RoundedBox args={[w - 0.012, dh - gap, 0.012]} radius={0.003} smoothness={2} castShadow receiveShadow>
              {white}
            </RoundedBox>
            {/* the finger slot */}
            <mesh position={[0, dh / 2 - 0.03, 0.0062]}>
              <planeGeometry args={[0.14, 0.018]} />
              <meshStandardMaterial color="#5a544c" roughness={0.9} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

// One object on the desk that is also a page: clicking it goes there, and
// hovering it nudges its tag (see Tags.tsx).
function Prop(props: {
  route: Route
  go: (r: Route) => void
  position: readonly [number, number, number]
  rotationY?: number
  children: ReactNode
}) {
  const lift = useRef<Group>(null)
  const hovered = useRef(false)
  useFrame((_, dt) => {
    if (lift.current) lift.current.position.y = MathUtils.damp(lift.current.position.y, hovered.current ? 0.012 : 0, 10, Math.min(dt, 0.05))
  })
  const hover = (on: boolean) => {
    hovered.current = on
    hoverTag(props.route, on)
    document.body.style.cursor = on ? 'pointer' : ''
  }
  return (
    <group
      position={props.position}
      rotation={[0, props.rotationY ?? 0, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        hover(false)
        props.go(props.route)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        hover(true)
      }}
      onPointerOut={() => hover(false)}
    >
      {/* lifts a hair off the desk on hover */}
      <group ref={lift}>{props.children}</group>
    </group>
  )
}
