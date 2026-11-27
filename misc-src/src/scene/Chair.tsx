import { useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, RepeatWrapping, Shape, ShapeGeometry, TubeGeometry, Vector3 } from 'three'
import { paintTexture } from './look'

// A bentwood rattan chair with a woven cane seat and back, the café chair of
// every Seoul study corner. The cane is the classic octagonal weave, drawn
// as colour plus a cut-out mask, so the floor shows through its holes.
// Origin: on the floor under the seat's centre; the seat faces -z.

const SEAT_Y = 0.46
const ROD = 0.014

export function Chair() {
  const { color, alpha } = useMemo(() => cane(), [])
  const rattan = <meshStandardMaterial color="#e9d6b4" roughness={0.55} />
  const weave = <meshStandardMaterial map={color} alphaMap={alpha} alphaTest={0.5} side={DoubleSide} roughness={0.7} color="#f0dcb8" />

  const geo = useMemo(() => {
    const tube = (pts: [number, number, number][], closed = false, r = ROD) =>
      new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed, 'catmullrom', 0.2), 96, r, 10, closed)
    const sw = 0.21
    const sd = 0.2
    // the seat ring: a rounded square
    const ring = tube([[-sw, SEAT_Y, -sd], [0, SEAT_Y, -sd - 0.02], [sw, SEAT_Y, -sd], [sw + 0.02, SEAT_Y, 0], [sw, SEAT_Y, sd], [0, SEAT_Y, sd + 0.01], [-sw, SEAT_Y, sd], [-sw - 0.02, SEAT_Y, 0]], true, ROD * 1.2)
    // the back: one bent rod rising from the back legs in a tall arch, and an
    // inner loop inside it
    const arch = (s: number, top: number) => {
      const pts: [number, number, number][] = []
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI
        const x = -Math.cos(a) * sw * s
        const y = SEAT_Y + Math.sin(a) * top + (Math.sin(a) > 0.3 ? 0.18 : Math.sin(a) * 0.6)
        pts.push([x, y, sd + 0.03 + Math.sin(a) * 0.05])
      }
      return pts
    }
    const back = tube([[-sw, 0, sd + 0.02], [-sw, SEAT_Y * 0.6, sd + 0.025], ...arch(1, 0.26), [sw, SEAT_Y * 0.6, sd + 0.025], [sw, 0, sd + 0.02]])
    const inner = tube(arch(0.72, 0.19), false, ROD * 0.8)
    // front legs, splayed a touch, and a stretcher ring low down
    const legs = [-1, 1].map((s) => tube([[s * sw, SEAT_Y, -sd], [s * (sw + 0.01), SEAT_Y * 0.5, -sd - 0.01], [s * (sw + 0.02), 0, -sd - 0.02]]))
    const stretch = tube([[-sw - 0.01, 0.16, -sd - 0.01], [sw + 0.01, 0.16, -sd - 0.01], [sw + 0.01, 0.16, sd + 0.02], [-sw - 0.01, 0.16, sd + 0.02]], true, ROD * 0.7)
    // the cane panels: a rounded seat, and the back's arch
    const seatShape = new Shape()
    seatShape.moveTo(-sw, -sd).lineTo(sw, -sd).quadraticCurveTo(sw + 0.02, 0, sw, sd).lineTo(-sw, sd).quadraticCurveTo(-sw - 0.02, 0, -sw, -sd)
    const seat = new ShapeGeometry(seatShape)
    seat.rotateX(Math.PI / 2)
    seat.translate(0, SEAT_Y, 0)
    const backShape = new Shape()
    const a0 = arch(0.95, 0.24)
    backShape.moveTo(a0[0][0], a0[0][1] - SEAT_Y - 0.02)
    a0.forEach(([x, y]) => backShape.lineTo(x, y - SEAT_Y))
    backShape.lineTo(a0[a0.length - 1][0], 0.12).lineTo(a0[0][0], 0.12)
    const backPanel = new ShapeGeometry(backShape)
    backPanel.translate(0, SEAT_Y, sd + 0.06)
    for (const g of [seat, backPanel]) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) * 40, (g === seat ? p.getZ(i) : p.getY(i)) * 40)
    }
    return { ring, back, inner, legs, stretch, seat, backPanel }
  }, [])

  return (
    <group>
      {[geo.ring, geo.back, geo.inner, geo.stretch, ...geo.legs].map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          {rattan}
        </mesh>
      ))}
      <mesh geometry={geo.seat} castShadow receiveShadow>
        {weave}
      </mesh>
      <mesh geometry={geo.backPanel} castShadow receiveShadow>
        {weave}
      </mesh>
    </group>
  )
}

// One tile of octagonal cane weave: strands across, down and on both
// diagonals, leaving an octagon of air in every cell.
function cane() {
  const S = 128
  const strands = (g: CanvasRenderingContext2D, ink: string, hi: string) => {
    g.lineCap = 'round'
    const line = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      g.strokeStyle = ink
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x0, y0)
      g.lineTo(x1, y1)
      g.stroke()
      g.strokeStyle = hi
      g.lineWidth = w * 0.35
      g.beginPath()
      g.moveTo(x0, y0)
      g.lineTo(x1, y1)
      g.stroke()
    }
    // horizontal and vertical pairs
    for (const o of [S * 0.42, S * 0.58]) {
      line(0, o, S, o, 9)
      line(o, 0, o, S, 9)
    }
    // the two diagonals (corner to corner, so the tile repeats seamlessly)
    line(0, 0, S, S, 10)
    line(S, 0, 0, S, 10)
  }
  const color = paintTexture(S, S, (g) => {
    g.fillStyle = '#c9a777'
    g.fillRect(0, 0, S, S)
    strands(g, '#d9bb8b', '#f2dfba')
  })
  const alpha = paintTexture(S, S, (g) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, S, S)
    strands(g, '#fff', '#fff')
  })
  for (const t of [color, alpha]) {
    t.wrapS = t.wrapT = RepeatWrapping
  }
  return { color, alpha }
}
