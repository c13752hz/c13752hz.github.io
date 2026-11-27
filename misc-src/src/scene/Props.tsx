import { Billboard, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, DoubleSide, LatheGeometry, Vector2, type ShaderMaterial } from 'three'
import { SET } from './shots'

// Set dressing on the desk that is not a page: a brass mushroom lamp glowing
// warm, a stack of linen-bound books and a mug of coffee.

export function Props() {
  return (
    <>
      <MushroomLamp position={SET.deskLamp} />
      <Books position={SET.books} />
      <Mug position={SET.mug} />
    </>
  )
}

// A mushroom lamp in brushed champagne brass: a dome on a flared column. The
// underside of the dome glows; a warm light under it pools on the desk.
function MushroomLamp({ position }: { position: readonly [number, number, number] }) {
  const { cap, foot } = useMemo(() => {
    const v = (pts: number[][]) => pts.map(([x, y]) => new Vector2(x, y))
    // the cap: a dome with a softly rolled rim
    const dome: number[][] = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * (Math.PI / 2)
      dome.push([Math.cos(a) * 0.12, Math.sin(a) * 0.085])
    }
    const cap = new LatheGeometry(v([[0.0, -0.004], [0.118, -0.004], ...dome]), 64)
    // the stem flares into a low domed foot
    const foot = new LatheGeometry(v([[0, 0], [0.07, 0], [0.072, 0.004], [0.06, 0.012], [0.03, 0.05], [0.02, 0.12], [0.016, 0.22], [0, 0.22]]), 64)
    return { cap, foot }
  }, [])
  return (
    <group position={position}>
      <mesh geometry={foot} castShadow receiveShadow>
        <meshStandardMaterial color="#d8c3a0" metalness={1} roughness={0.32} />
      </mesh>
      <mesh geometry={cap} position={[0, 0.22, 0]} castShadow>
        <meshStandardMaterial color="#d8c3a0" metalness={1} roughness={0.28} side={DoubleSide} />
      </mesh>
      {/* the glowing diffuser under the dome */}
      <mesh position={[0, 0.214, 0]} rotation-x={Math.PI / 2}>
        <circleGeometry args={[0.112, 48]} />
        <meshStandardMaterial color="#fff3df" emissive="#ffd6a0" emissiveIntensity={1.3} />
      </mesh>
      <pointLight position={[0, 0.18, 0]} intensity={0.7} distance={1.4} decay={1.8} color="#ffd6a6" />
    </group>
  )
}

// Three books lying flat, linen covers in oat, sage and cream.
const BOOKS = [
  { w: 0.17, d: 0.24, h: 0.028, color: '#c9b79a', r: 0.06 },
  { w: 0.15, d: 0.21, h: 0.022, color: '#8f9e86', r: -0.08 },
  { w: 0.13, d: 0.19, h: 0.03, color: '#ece4d4', r: 0.14 },
]
function Books({ position }: { position: readonly [number, number, number] }) {
  let y = 0
  return (
    <group position={position}>
      {BOOKS.map((b, i) => {
        const at = y + b.h / 2
        y += b.h
        return (
          <group key={i} position={[0, at, 0]} rotation-y={b.r}>
            <RoundedBox args={[b.w, b.h, b.d]} radius={0.003} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color={b.color} roughness={0.85} />
            </RoundedBox>
            {/* the pages, showing at the fore-edge */}
            <mesh position={[0.004, 0, 0]}>
              <boxGeometry args={[b.w - 0.004, b.h - 0.006, b.d - 0.008]} />
              <meshStandardMaterial color="#f7f2e7" roughness={0.9} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

// A stoneware mug, turned on a lathe: a glazed outside, a darker inside with coffee.
function Mug({ position }: { position: readonly [number, number, number] }) {
  const body = useMemo(() => {
    const p = [
      [0, 0],
      [0.036, 0],
      [0.039, 0.004],
      [0.04, 0.09],
      [0.042, 0.095],
      [0.037, 0.095],
      [0.036, 0.008],
      [0, 0.008],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(p, 48)
  }, [])
  return (
    <group position={position}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial color="#e9e4da" roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.072, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.036, 40]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.15} />
      </mesh>
      <mesh position={[0.04, 0.05, 0]} rotation-z={-Math.PI / 2} castShadow>
        <torusGeometry args={[0.02, 0.0055, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#e9e4da" roughness={0.25} />
      </mesh>
      <Steam />
    </group>
  )
}

// Steam off the coffee: a plane of drifting Perlin noise, faded at its sides
// and top. Henry Heffernan's coffee steam (henryjeff/portfolio-website, MIT).
function Steam() {
  const mat = useRef<ShaderMaterial>(null)
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime * 1000
  })
  return (
    <Billboard position={[0, 0.18, 0]} lockX lockZ>
      <mesh>
        <planeGeometry args={[0.07, 0.18, 8, 24]} />
        <shaderMaterial
          ref={mat}
          transparent
          depthWrite={false}
          uniforms={{ uTime: { value: 0 }, uTimeFrequency: { value: 0.0004 }, uUvFrequency: { value: new Vector2(3, 5) }, uColor: { value: new Color('#ffffff') } }}
          vertexShader={STEAM_VERT}
          fragmentShader={STEAM_FRAG}
        />
      </mesh>
    </Billboard>
  )
}

const PERLIN = /* glsl */ `
vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float perlin2d(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod(Pi, 289.0);
  vec4 ix = Pi.xzxz; vec4 iy = Pi.yyww; vec4 fx = Pf.xzxz; vec4 fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = 2.0 * fract(i * 0.0243902439) - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x); vec2 g10 = vec2(gx.y, gy.y); vec2 g01 = vec2(gx.z, gy.z); vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11));
  g00 *= norm.x; g01 *= norm.y; g10 *= norm.z; g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x)); float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z)); float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fade_xy = fade(Pf.xy);
  vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
  return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
}`

const STEAM_VERT = /* glsl */ `
uniform float uTime; varying vec2 vUv;
${PERLIN}
void main() {
  vec3 p = position;
  vec2 d = uv * 5.0;
  d.y -= uTime * 0.0002;
  // sways more the higher it rises
  p.x += perlin2d(d) * pow(uv.y * 3.0, 2.0) * 0.004;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vUv = uv;
}`

const STEAM_FRAG = /* glsl */ `
uniform float uTime; uniform float uTimeFrequency; uniform vec2 uUvFrequency; uniform vec3 uColor; varying vec2 vUv;
${PERLIN}
void main() {
  vec2 uv = vUv * uUvFrequency;
  uv.y -= uTime * uTimeFrequency;
  float border = min(vUv.x * 4.0, (1.0 - vUv.x) * 4.0) * (1.0 - vUv.y);
  float a = clamp(perlin2d(uv) * border * 0.6, 0.0, 1.0);
  gl_FragColor = vec4(uColor, a * 0.7);
}`
