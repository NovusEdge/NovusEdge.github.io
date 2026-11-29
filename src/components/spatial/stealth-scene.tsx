import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { BACKUP, CONE, CORRIDOR, FRAME, GUARD, LAMPS, PATROL, ROOMS, ROUTE, SLAB, TORCH, WALL, WALLS, along, type Pt, type Rect, type Stage } from './stealth-figure'

// Floor tiles (x, y) are three.js (x, z); height is y.
type V3 = [number, number, number]
const on = ([x, y]: Pt, height = 0): V3 => [x, height, y]

type Palette = Record<'ink' | 'gold' | 'blue' | 'floor' | 'wall' | 'rule' | 'flame', THREE.Color> & { dark: boolean }
function readPalette(el: Element): Palette {
  const style = getComputedStyle(el)
  const read = (token: string) => new THREE.Color(style.getPropertyValue(token).trim())
  const [ink, surface, gold] = [read('--sp-ink'), read('--sp-surface'), read('--sp-a')]
  const dark = surface.getHSL({ h: 0, s: 0, l: 0 }).l < 0.5
  const tint = (amount: number) => surface.clone().lerp(ink, amount)
  // On the dark theme the surfaces are lifted off the page colour, or torchlight has nothing to show on.
  return { ink, gold, blue: read('--sp-b'), floor: tint(dark ? 0.13 : 0.26), wall: tint(dark ? 0.22 : 0.1), rule: tint(dark ? 0.24 : 0.4), flame: gold.clone().lerp(new THREE.Color('#fff'), 0.15), dark }
}

// kit.tsx's iso() is this camera's projection times √1.5, so FRAME converts to world units by that.
const SCALE = Math.sqrt(1.5)
const CENTRE = (() => {
  const [u, v] = [(FRAME.x + FRAME.w / 2) / 0.866, (FRAME.y + FRAME.h / 2) / 0.5]
  return on([(u + v) / 2, (v - u) / 2])
})()

// True isometric: an orthographic camera on the (1, 1, 1) diagonal, zoomed so FRAME fills the canvas.
function Rig() {
  const { camera, size, invalidate } = useThree()
  useLayoutEffect(() => {
    camera.position.set(CENTRE[0] + 30, 30, CENTRE[2] + 30)
    camera.lookAt(...CENTRE)
    camera.zoom = size.width / (FRAME.w / SCALE)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, invalidate])
  return null
}

function Block({ box: [x0, y0, x1, y1], from, to, color, cast = true }: { box: Rect; from: number; to: number; color: THREE.Color; cast?: boolean }) {
  return (
    <mesh position={[(x0 + x1) / 2, (from + to) / 2, (y0 + y1) / 2]} castShadow={cast} receiveShadow>
      <boxGeometry args={[x1 - x0, to - from, y1 - y0]} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

const INTERIORS: Rect[] = [[0, 0, 3, 4], CORRIDOR, [10, 0, 14, 4], [10, -3, 14, 0]]
const TILE_LINES = new Float32Array(
  INTERIORS.flatMap(([x0, y0, x1, y1]) => [
    ...Array.from({ length: x1 - x0 - 1 }, (_, i) => [x0 + i + 1, 0.004, y0, x0 + i + 1, 0.004, y1]),
    ...Array.from({ length: y1 - y0 - 1 }, (_, j) => [x0, 0.004, y0 + j + 1, x1, 0.004, y0 + j + 1]),
  ]).flat(),
)

function Pawn({ at, color, grow = 1, opacity = 1 }: { at: Pt; color: THREE.Color; grow?: number; opacity?: number }) {
  const look = <meshLambertMaterial color={color} transparent={opacity < 1} opacity={opacity} />
  return (
    <group position={on(at)} scale={Math.max(0.001, grow)} visible={opacity > 0.02 && grow > 0.02}>
      <mesh position={[0, 0.27, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.18, 0.54, 24]} />
        {look}
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <sphereGeometry args={[0.135, 24, 16]} />
        {look}
      </mesh>
    </group>
  )
}

// The sight cone as a fan on the floor, each ray cut where it meets a corridor wall.
function Sight({ look, color }: { look: number; color: THREE.Color }) {
  const geometry = useMemo(() => {
    const [x0, y0, x1, y1] = CORRIDOR
    const rim = Array.from({ length: 19 }, (_, i) => {
      const a = ((look - CONE.half + (i * CONE.half) / 9) * Math.PI) / 180
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const reach = Math.min(CONE.reach, ((c > 0 ? x1 : x0) - GUARD[0]) / c, ((s > 0 ? y1 : y0) - GUARD[1]) / s)
      return on([GUARD[0] + c * reach, GUARD[1] + s * reach], 0.012)
    })
    const fan = rim.slice(1).flatMap((point, i) => [on(GUARD, 0.012), point, rim[i]])
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(fan.flat(), 3))
  }, [look])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial color={color} transparent opacity={0.34} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

const HEAD = on(GUARD, 0.8)
const WIRES = LAMPS.map((lamp) => {
  const end = on(lamp, WALL.tall + 0.1)
  const mid: V3 = [(HEAD[0] + end[0]) / 2, 3.1, (HEAD[2] + end[2]) / 2]
  return new THREE.QuadraticBezierCurve3(new THREE.Vector3(...HEAD), new THREE.Vector3(...mid), new THREE.Vector3(...end))
})
const WIRE_POINTS = WIRES.map((wire) => wire.getPoints(40))
const patrolAt = (phase: number): Pt => {
  const k = (((phase % 1) + 1) % 1) * PATROL.length
  const [a, b] = [PATROL[Math.floor(k)], PATROL[(Math.floor(k) + 1) % PATROL.length]]
  return [a[0] + (b[0] - a[0]) * (k % 1), a[1] + (b[1] - a[1]) * (k % 1)]
}
// Where the looping parts stand when nothing moves: the patrol clear of the door, the pulses mid-wire.
const REST = { patrol: 0.08, pulse: 0.55 }

function Level({ s, running, palette }: { s: Stage; running: boolean; palette: Palette }) {
  const invalidate = useThree((state) => state.invalidate)
  const clock = useRef(0)
  const patrol = useRef<THREE.Group>(null)
  const flame = useRef<THREE.Mesh>(null)
  const pulses = useRef<(THREE.Mesh | null)[]>([])
  const key = useRef<THREE.DirectionalLight>(null)
  // The target is not in the scene graph, so nothing else would update its matrix.
  useLayoutEffect(() => {
    key.current!.target.position.set(7, 0, 0.5)
    key.current!.target.updateMatrixWorld()
  }, [])
  const raised = s.backup > 0.5

  // The loops: the patrol, the flame's flicker and the pulses on the wires. They ask for the next
  // frame only while the figure runs; every other frame comes from a prop changing.
  useFrame((state, delta) => {
    if (!running) return
    clock.current += Math.min(delta, 0.1)
    const t = clock.current
    patrol.current?.position.set(...on(patrolAt(REST.patrol + t / 11)))
    flame.current?.scale.set(1 + 0.08 * Math.sin(t * 11), 1 + 0.12 * Math.sin(t * 7 + 1), 1)
    pulses.current.forEach((pulse, i) => pulse?.position.copy(WIRES[i >> 1].getPoint((REST.pulse + t / 1.3 + (i & 1) / 2) % 1)))
    state.invalidate()
  })
  useEffect(() => {
    if (running) invalidate()
  }, [running, invalidate])

  const guardColor = s.fsm >= 1.5 ? palette.gold : palette.ink
  return (
    <>
      <Rig />
      {/* Light on the shadowed floor is ambient plus fill; the key adds the rest. The key comes over the
          back walls, so each one lays a strip of shadow about 1.5 tiles deep along its foot. */}
      <ambientLight intensity={palette.dark ? 0.65 : 0.85} />
      <directionalLight position={[-4, 10, 20]} intensity={palette.dark ? 0.9 : 1.0} />
      <directionalLight ref={key} position={[1, 20, -26.5]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02}>
        <orthographicCamera attach="shadow-camera" args={[-9.5, 9.5, 9.5, -9.5, 1, 80]} />
      </directionalLight>

      {ROOMS.map((room) => (
        <Block key={room.join()} box={room} from={-SLAB} to={0} color={palette.floor} cast={false} />
      ))}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[TILE_LINES, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={palette.rule} />
      </lineSegments>
      {WALLS.map((wall) => (
        <Block key={wall.join()} box={wall} from={0} to={WALL.tall} color={palette.wall} />
      ))}
      {/* The vault door, swung open into the vault on its hinge at the doorway's left post. */}
      <group position={[11.5, 0, -WALL.thick / 2]} rotation-y={1.25}>
        <Block box={[0, -0.05, 1, 0.05]} from={0} to={WALL.tall - 0.15} color={palette.rule} />
      </group>
      <Block box={[12.6, -2.5, 13.3, -2.05]} from={0} to={0.4} color={palette.blue} />

      <Sight look={s.look} color={palette.blue} />
      <Line points={ROUTE.map((p) => on(p, 0.016))} color={palette.ink} worldUnits lineWidth={0.05} dashed dashSize={0.2} gapSize={0.16} transparent opacity={1 - 0.5 * Math.min(1, Math.max(0, s.backup))} />

      <group position={[TORCH[0], 0.78, 0.16]} visible={s.torch > 0.01}>
        <mesh position={[0, -0.13, -0.06]} rotation-x={-0.45}>
          <cylinderGeometry args={[0.035, 0.025, 0.34, 10]} />
          <meshLambertMaterial color={palette.ink} />
        </mesh>
        <group position={[0, 0.06, 0]} scale={Math.max(0.001, s.torch)}>
          <mesh ref={flame} position={[0, 0.14, 0]}>
            <coneGeometry args={[0.13, 0.42, 16]} />
            <meshBasicMaterial color={palette.gold} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <sphereGeometry args={[0.3, 20, 14]} />
            <meshBasicMaterial color={palette.gold} transparent opacity={0.2} depthWrite={false} />
          </mesh>
        </group>
      </group>
      <pointLight position={[TORCH[0], 1.0, 0.34]} color={palette.flame} intensity={s.light * (palette.dark ? 8 : 5.5)} decay={1.3} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.004} />

      <Pawn at={along(s.walk)} color={palette.blue} opacity={s.player} />
      <Pawn at={GUARD} color={guardColor} />
      {BACKUP.map((spot) => (
        <Pawn key={spot.join()} at={spot} color={palette.gold} grow={s.backup} />
      ))}
      <group ref={patrol} position={on(patrolAt(REST.patrol))}>
        <Pawn at={[0, 0]} color={raised ? palette.gold : palette.ink} />
      </group>

      {LAMPS.map((lamp, i) => (
        <group key={i}>
          <mesh position={on(lamp, WALL.tall + 0.1)}>
            <sphereGeometry args={[0.11, 20, 14]} />
            <meshBasicMaterial color={raised ? palette.gold : palette.rule} />
          </mesh>
          {/* The alarm reaches a room as light: a warm wash from above its middle. */}
          <pointLight position={[12, 1.8, i ? -1.5 : 2]} color={palette.gold} intensity={Math.max(0, s.backup) * (palette.dark ? 2.5 : 1.5)} decay={1.2} />
          {/* Each wire twice: the line, and a wide faint one under it for the glow. */}
          {s.alarm > 0 &&
            [0.08, 0.2].map((width) => (
              <Line key={width} points={WIRE_POINTS[i].slice(0, Math.max(2, Math.ceil(s.alarm * WIRE_POINTS[i].length)))} color={palette.gold} worldUnits lineWidth={width} transparent opacity={width > 0.1 ? 0.22 : 1} depthWrite={false} />
            ))}
          {[0, 1].map((n) => (
            <mesh key={n} ref={(mesh) => void (pulses.current[i * 2 + n] = mesh)} position={WIRES[i].getPoint((REST.pulse + n / 2) % 1)} visible={s.alarm === 1}>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshBasicMaterial color={palette.flame} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

export default function StealthScene({ s, running }: { s: Stage; running: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const [palette, setPalette] = useState<Palette | null>(null)
  useEffect(() => {
    const read = () => setPalette(readPalette(host.current!))
    read()
    const theme = new MutationObserver(read)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => theme.disconnect()
  }, [])

  return (
    <div ref={host} className="sl-canvas">
      {palette && (
        <Canvas orthographic flat shadows="percentage" frameloop="demand" dpr={[1, 2]} gl={{ antialias: true, alpha: true }} camera={{ near: 1, far: 200 }}>
          <Level s={s} running={running} palette={palette} />
        </Canvas>
      )}
    </div>
  )
}
