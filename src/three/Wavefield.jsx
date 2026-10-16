import { Component, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import useReducedMotion from '../hooks/useReducedMotion'
import useIsMobile from '../hooks/useIsMobile'

/* ──────────────────────────────────────────────────────────
   HARMONIC WAVEFIELD + CURSOR PLASMA
   Lines: GPU ribbons, traveling harmonics (visible flow).
   Sparks: point cloud that ignites around the cursor.
   Halo: swirling fbm plasma that tracks the cursor.
   Hardened: DPR budget, no MSAA, context-loss + error
   boundary fallbacks (never a white hero again).
   ────────────────────────────────────────────────────────── */

const WIN_W = typeof window !== 'undefined'
  ? window.innerWidth : 1280
const WIN_H = typeof window !== 'undefined'
  ? window.innerHeight : 800
const WIN_D = typeof window !== 'undefined'
  ? Math.min(window.devicePixelRatio || 1, 2) : 1

/* Keep the drawing buffer under ~9M px at any viewport/DPR.
   Fullscreen 4K dpr2 would otherwise ask for 20M+ px and
   drivers/composers start failing (the white frame). */
function safeDpr(mobile) {
  const w = Math.max(1, window.innerWidth)
  const h = Math.max(1, window.innerHeight)
  const cap = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2)
  return Math.max(1, Math.min(cap, Math.sqrt(9000000 / (w * h))))
}

function useSafeDpr(mobile) {
  const [dpr, setDpr] = useState(() => safeDpr(mobile))
  useEffect(() => {
    let raf = 0
    const onR = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setDpr(safeDpr(mobile)))
    }
    window.addEventListener('resize', onR)
    return () => {
      window.removeEventListener('resize', onR)
      cancelAnimationFrame(raf)
    }
  }, [mobile])
  return dpr
}

/* If anything inside the Canvas throws, swap to Canvas2D. */
class GLBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const LINE_VERT = /* glsl */ `
uniform float uTime;
uniform vec3  uPointerL;
uniform float uEnergy;
uniform vec2  uRes;
uniform float uWidth;
uniform float uSpan;
uniform float uDepth;
uniform float uFan;
uniform float uAmp;
attribute float aT;
attribute float aSide;
attribute float aLine;
varying float vT;
varying float vSide;
varying float vLine;
varying float vFade;
varying float vInfl;
float hash(float n){
  return fract(sin(n) * 43758.5453123);
}
vec3 curvePoint(float t, float line){
  float h1 = hash(line + 11.13);
  float h2 = hash(line * 1.71 + 3.70);
  float h3 = hash(line * 2.93 + 7.31);
  float x   = (t - 0.5) * uSpan;
  float fan = (h1 - 0.5) * 2.0;
  float env = smoothstep(0.0, 0.2, t);
  // per-line wave speeds
  float s1 = 1.5 + h2 * 0.8;
  float s2 = 2.0 + h1 * 1.0;
  float s3 = 2.6 + h3 * 1.2;
  // traveling harmonics — crests run along the line
  float y = fan * uFan * pow(t, 1.35);
  y += env * uAmp * (0.55 + 0.45 * h3) * (
        sin(t *  3.2 - uTime * 1.1 * s1 + h1 * 2.0)   * 0.55
      + sin(t *  6.5 - uTime * s1 + h3 * 6.283)       * 0.50
      + sin(t * 12.0 - uTime * s2 + h1 * 6.283)       * 0.26
      + sin(t * 21.0 - uTime * s3 + h2 * 6.283)       * 0.12
      );
  // slow breathing so idle lines never freeze
  y += sin(uTime * 0.35 + h1 * 6.283) * 0.18;
  x += env * sin(t * 8.0 - uTime * s2 * 0.7
       + h2 * 6.283) * 0.06;
  // cursor flow: gaussian lift + traveling ripple
  vec2 rel  = vec2(x, y) - uPointerL.xy;
  float d2  = dot(rel, rel);
  float infl = exp(-d2 * 2.0);
  float rip  = sin(sqrt(d2) * 16.0 - uTime * 5.0);
  y += infl * rip * (0.22 + 0.30 * uEnergy);
  float z = (h2 - 0.5) * uDepth
          + sin(t * 5.0 - uTime * s1 * 0.6
              + h3 * 6.283) * 0.18
          + infl * 0.35;
  return vec3(x, y, z);
}
void main(){
  vec3 pA = curvePoint(aT, aLine);
  vec3 pB = curvePoint(min(aT + 0.012, 1.0), aLine);
  vec4 cA = projectionMatrix * modelViewMatrix
          * vec4(pA, 1.0);
  vec4 cB = projectionMatrix * modelViewMatrix
          * vec4(pB, 1.0);
  vec2 ndcA = cA.xy / max(cA.w, 1e-6);
  vec2 ndcB = cB.xy / max(cB.w, 1e-6);
  vec2 dirP = normalize(
    vec2((ndcB - ndcA).x * uRes.x,
         (ndcB - ndcA).y * uRes.y) + vec2(1e-6));
  vec2 nrmP = vec2(-dirP.y, dirP.x);
  float h3    = hash(aLine * 2.93 + 7.31);
  float taper = pow(max(sin(3.14159265 * aT), 0.0), 0.65);
  float wpx   = uWidth * (0.45 + h3 * 1.1) * taper;
  // lines swell and ignite near the cursor
  vec2 relP   = vec2(pA.x, pA.y) - uPointerL.xy;
  float infl  = exp(-dot(relP, relP) * 1.6);
  wpx *= 1.0 + infl * (1.4 + uEnergy * 2.0);
  vInfl = infl;
  vec2 offNdc = nrmP * aSide * wpx * 2.0 / uRes;
  gl_Position = cA + vec4(offNdc * cA.w, 0.0, 0.0);
  vT    = aT;
  vSide = aSide;
  vLine = aLine;
  vFade = taper * (0.55 + 0.45 * h3);
}
`

const LINE_FRAG = /* glsl */ `
precision highp float;
varying float vT;
varying float vSide;
varying float vLine;
varying float vFade;
varying float vInfl;
float hash(float n){
  return fract(sin(n) * 43758.5453123);
}
void main(){
  float hl = hash(vLine * 3.37 + 1.7);
  vec3 violet = vec3(0.45, 0.16, 0.96);
  vec3 pink   = vec3(0.87, 0.48, 1.00);
  vec3 icy    = vec3(0.55, 0.88, 1.00);
  vec3 col = mix(violet, pink, smoothstep(0.15, 0.95, vT));
  col = mix(col, icy, smoothstep(0.88, 0.95, hl));
  // near the cursor: shift to hot purple and brighten
  vec3 hot = vec3(0.66, 0.24, 1.0);
  col = mix(col, hot, clamp(vInfl * 1.3, 0.0, 1.0));
  float core = 1.0 - abs(vSide);
  float glow = pow(core, 2.0);
  float a = glow * vFade * (1.0 + vInfl * 0.8);
  if (a < 0.003) discard;
  gl_FragColor = vec4(col * (0.28 + glow * 2.4 + vInfl * 1.6), a);
}
`

const SPARK_VERT = /* glsl */ `
uniform float uTime;
uniform vec3  uPointerL;
uniform float uEnergy;
uniform float uDpr;
uniform float uSpan;
uniform float uDepth;
attribute vec3  aSeed;
attribute float aRand;
varying float vGlow;
varying float vMix;
void main(){
  vec3 p = vec3(
    (aSeed.x - 0.5) * uSpan * 1.15,
    (aSeed.y - 0.5) * 5.0,
    (aSeed.z - 0.5) * uDepth * 1.3
  );
  // lazy ambient drift
  float t = uTime * (0.15 + aRand * 0.25);
  p.x += sin(t * 1.3 + aRand * 6.283) * 0.45;
  p.y += sin(t * 1.7 + aSeed.x * 6.283) * 0.40;
  p.z += cos(t * 1.1 + aSeed.y * 6.283) * 0.30;
  // cursor ignition: swirl + push + jitter
  vec3 d    = p - uPointerL;
  float d2  = dot(d, d);
  float infl = exp(-d2 * 1.6);
  vec3 dir  = normalize(d + vec3(1e-5));
  vec3 tang = normalize(
    cross(dir, vec3(0.0, 0.0, 1.0)) + vec3(1e-5));
  p += (dir * 0.5 + tang * 1.2)
     * infl * (0.35 + uEnergy * 1.6);
  p += tang * sin(uTime * 9.0 + aRand * 40.0)
     * infl * uEnergy * 0.25;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = (1.2 + aRand * 2.2)
             * (1.0 + infl * (0.8 + uEnergy * 5.0));
  gl_PointSize = size * uDpr * (7.5 / -mv.z);
  float flick = 0.7 + 0.3 * sin(uTime * 10.0 + aRand * 80.0);
  vGlow = 0.10
        + infl * (0.35 + uEnergy * 1.4) * flick;
  vMix = aRand;
}
`

const SPARK_FRAG = /* glsl */ `
precision highp float;
varying float vGlow;
varying float vMix;
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.05, d);
  a *= a * vGlow;
  if (a < 0.004) discard;
  vec3 deep = vec3(0.55, 0.20, 1.00);
  vec3 pink = vec3(0.92, 0.55, 1.00);
  vec3 col  = mix(deep, pink, vMix);
  col = mix(col, vec3(1.0), vGlow * 0.5);
  gl_FragColor = vec4(col * (0.5 + vGlow * 2.2), a);
}
`

const HALO_VERT = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix
              * vec4(position, 1.0);
}
`

const HALO_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uEnergy;
varying vec2 vUv;
float h2(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x),
             mix(h2(i + vec2(0.0, 1.0)),
                 h2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){
    v += a * vnoise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}
void main(){
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;
  // swirling plasma: noise rotates with distance + time
  float ang = uTime * 0.5 + (1.0 - r) * 2.2;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 q = rot * p * 2.4;
  float n = fbm(q + vec2(uTime * 0.35, -uTime * 0.2));
  n = smoothstep(0.25, 0.85, n);
  float falloff = pow(1.0 - r, 2.2);
  float core    = pow(1.0 - r, 5.0);
  vec3 deep  = vec3(0.40, 0.12, 0.95);
  vec3 light = vec3(0.80, 0.45, 1.00);
  vec3 col   = mix(deep, light, n) + core * 0.6;
  float power = 0.30 + uEnergy * 0.9;
  float a = (falloff * (0.35 + 0.65 * n) + core * 0.5) * power;
  gl_FragColor = vec4(col * a * 1.6, a);
}
`

function buildField(lines, samples) {
  const verts = lines * samples * 2
  const position = new Float32Array(verts * 3)
  const aT = new Float32Array(verts)
  const aSide = new Float32Array(verts)
  const aLine = new Float32Array(verts)
  let v = 0
  for (let l = 0; l < lines; l++) {
    for (let s = 0; s < samples; s++) {
      const t = s / (samples - 1)
      for (let side = 0; side < 2; side++) {
        aT[v] = t
        aSide[v] = side === 0 ? -1 : 1
        aLine[v] = l
        v++
      }
    }
  }
  const idx = []
  const stride = samples * 2
  for (let l = 0; l < lines; l++) {
    const base = l * stride
    for (let s = 0; s < samples - 1; s++) {
      const v0 = base + s * 2
      idx.push(v0, v0 + 1, v0 + 2, v0 + 2, v0 + 1, v0 + 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(position, 3))
  g.setAttribute('aT', new THREE.BufferAttribute(aT, 1))
  g.setAttribute('aSide', new THREE.BufferAttribute(aSide, 1))
  g.setAttribute('aLine', new THREE.BufferAttribute(aLine, 1))
  g.setIndex(idx)
  return g
}

function buildSparks(count) {
  const position = new Float32Array(count * 3)
  const aSeed = new Float32Array(count * 3)
  const aRand = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    aSeed[i * 3] = Math.random()
    aSeed[i * 3 + 1] = Math.random()
    aSeed[i * 3 + 2] = Math.random()
    aRand[i] = Math.random()
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(position, 3))
  g.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 3))
  g.setAttribute('aRand', new THREE.BufferAttribute(aRand, 1))
  return g
}

function Field({ reduced, mobile }) {
  const group = useRef()
  const rot = useRef({ x: -0.1, y: 0, vx: 0, vy: 0 })
  const drag = useRef(null)
  const targetNdc = useRef(new THREE.Vector2(0, 0))
  const smoothNdc = useRef(new THREE.Vector2(0, 0))
  const prevNdc = useRef(new THREE.Vector2(0, 0))
  const tmpA = useRef(new THREE.Vector3())
  const tmpB = useRef(new THREE.Vector3())
  const halo = useRef()
  const worldPt = useRef(new THREE.Vector3())
  const { size, gl, invalidate } = useThree()

  const lineGeom = useMemo(
    () => buildField(mobile ? 14 : 26, mobile ? 72 : 110),
    [mobile],
  )
  const sparkGeom = useMemo(
    () => buildSparks(mobile ? 200 : 550),
    [mobile],
  )

  /* uRes/uWidth start at real window values so frame 1 is
     never rendered with a degenerate (1,1) resolution. */
  const U = useMemo(() => ({
    uTime:     { value: reduced ? 3.8 : 0 },
    uPointerL: { value: new THREE.Vector3(9, 9, 0) },
    uEnergy:   { value: 0 },
    uRes:      { value: new THREE.Vector2(WIN_W * WIN_D, WIN_H * WIN_D) },
    uDpr:      { value: WIN_D },
    uWidth:    { value: 2.2 * WIN_D },
    uSpan:     { value: mobile ? 7.5 : 9.5 },
    uDepth:    { value: 2.4 },
    uFan:      { value: 1.7 },
    uAmp:      { value: 1.35 },
  }), [mobile, reduced])

  const lineUniforms = useMemo(() => ({
    uTime: U.uTime, uPointerL: U.uPointerL, uEnergy: U.uEnergy,
    uRes: U.uRes, uWidth: U.uWidth, uSpan: U.uSpan,
    uDepth: U.uDepth, uFan: U.uFan, uAmp: U.uAmp,
  }), [U])

  const sparkUniforms = useMemo(() => ({
    uTime: U.uTime, uPointerL: U.uPointerL, uEnergy: U.uEnergy,
    uDpr: U.uDpr, uSpan: U.uSpan, uDepth: U.uDepth,
  }), [U])

  const haloUniforms = useMemo(() => ({
    uTime: U.uTime, uEnergy: U.uEnergy,
  }), [U])

  useEffect(() => {
    const dpr = gl.getPixelRatio()
    U.uRes.value.set(size.width * dpr, size.height * dpr)
    U.uDpr.value = dpr
    U.uWidth.value = (mobile ? 1.6 : 2.2) * dpr
    if (reduced) invalidate()
  }, [size, gl, mobile, U, reduced, invalidate])

  useEffect(() => {
    // hover works anywhere on screen, not just the canvas
    const onMove = (e) => {
      targetNdc.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1,
      )
      if (reduced) invalidate()
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const el = gl.domElement
    el.style.touchAction = 'pan-y'

    const onDown = (e) => {
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
      try { el.setPointerCapture(e.pointerId) } catch { /* noop */ }
    }
    const onDrag = (e) => {
      if (!drag.current) return
      if (e.pointerId !== drag.current.id) return
      const dx = e.clientX - drag.current.x
      const dy = e.clientY - drag.current.y
      drag.current.x = e.clientX
      drag.current.y = e.clientY
      const r = rot.current
      r.y += dx * 0.005
      r.vy = dx * 0.0009
      if (e.pointerType !== 'touch') {
        r.x += dy * 0.003
        r.vx = dy * 0.0005
      }
      if (reduced) invalidate()
    }
    const onUp = (e) => {
      if (drag.current && e.pointerId === drag.current.id) {
        drag.current = null
      }
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onDrag)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onDrag)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [gl, reduced, invalidate])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)

    if (!reduced) U.uTime.value += dt * 1.0

    // spring-damped cursor (frame-rate independent)
    const k = 1 - Math.exp(-12 * dt)
    smoothNdc.current.lerp(targetNdc.current, k)

    // energy: fast attack on movement, slow decay
    const speed = targetNdc.current.distanceTo(prevNdc.current)
      / Math.max(dt, 1e-3)
    prevNdc.current.copy(targetNdc.current)
    const want = THREE.MathUtils.clamp(speed * 0.30, 0, 1)
    const rate = want > U.uEnergy.value ? 10 : 2.0
    U.uEnergy.value +=
      (want - U.uEnergy.value) * (1 - Math.exp(-rate * dt))

    // unproject cursor onto field plane, into group space
    const cam = state.camera
    tmpA.current
      .set(smoothNdc.current.x, smoothNdc.current.y, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize()
    const dist = -cam.position.z / tmpA.current.z
    tmpB.current
      .copy(cam.position)
      .addScaledVector(tmpA.current, dist)
    worldPt.current.copy(tmpB.current)

    if (halo.current) {
      halo.current.position.copy(worldPt.current)
      halo.current.position.z = 0.4
      const sc = 2.6 + U.uEnergy.value * 1.8
      halo.current.scale.set(sc, sc, 1)
    }

    if (group.current) {
      group.current.worldToLocal(tmpB.current)
      U.uPointerL.value.lerp(
        tmpB.current,
        1 - Math.exp(-14 * dt),
      )
    }

    // rotation: drag + inertia + idle drift
    const r = rot.current
    if (!drag.current) {
      if (!reduced) r.y += dt * 0.06
      r.y += r.vy
      r.x += r.vx
      r.vy *= 0.94
      r.vx *= 0.94
    }
    r.x = THREE.MathUtils.clamp(r.x, -0.7, 0.7)
    if (group.current) group.current.rotation.set(r.x, r.y, 0)

    // demand mode: render only while something settles
    if (reduced) {
      const settling =
        Math.abs(r.vy) + Math.abs(r.vx) > 1e-4 ||
        U.uEnergy.value > 0.01 ||
        U.uPointerL.value.distanceTo(tmpB.current) > 0.002
      if (settling) invalidate()
    }
  })

  return (
    <>
      <mesh ref={halo} frustumCulled={false} renderOrder={5}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          vertexShader={HALO_VERT}
          fragmentShader={HALO_FRAG}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <group
        ref={group}
        position={[mobile ? 0 : 1.2, 0, 0]}
        scale={mobile ? 0.85 : 1}
      >
        <mesh geometry={lineGeom} frustumCulled={false}>
          <shaderMaterial
            vertexShader={LINE_VERT}
            fragmentShader={LINE_FRAG}
            uniforms={lineUniforms}
            transparent
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
        <points geometry={sparkGeom} frustumCulled={false}>
          <shaderMaterial
            vertexShader={SPARK_VERT}
            fragmentShader={SPARK_FRAG}
            uniforms={sparkUniforms}
            transparent
            depthWrite={false}
            depthTest={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </>
  )
}

export default function Wavefield() {
  const reduced = useReducedMotion()
  const mobile = useIsMobile()
  const dpr = useSafeDpr(mobile)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    console.info(
      '[StickForge] hero renderer: WebGL | dpr =',
      dpr.toFixed(2), '| reducedMotion =', reduced,
    )
  }, [dpr, reduced])

  if (failed) return <WavefieldFallback />

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    >
      <GLBoundary fallback={<WavefieldFallback />}>
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 0, 7.5], fov: 40 }}
          gl={{
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: 'high-performance',
          }}
          frameloop={reduced ? 'demand' : 'always'}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault()
                console.warn('[StickForge] WebGL context lost — switching to Canvas2D')
                setFailed(true)
              },
              false,
            )
          }}
        >
          {/* no trailing spaces in attach: the dark clear
              must actually bind, or the composer shows its
              default (white) clear when it re-inits */}
          <color attach="background" args={['#0a0813']} />
          <Field reduced={reduced} mobile={mobile} />
          {/* multisampling 0: MSAA buffers at fullscreen size
              are the white-frame trigger in postprocessing;
              mipmap bloom already hides aliasing */}
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              intensity={1.25}
              luminanceThreshold={0.2}
              luminanceSmoothing={0.3}
              radius={0.8}
            />
          </EffectComposer>
        </Canvas>
      </GLBoundary>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────
   ANIMATED CANVAS-2D FALLBACK (no WebGL / GPU disabled)
   Same look: ribbons flowing left -> right, purple plasma
   halo + sparks that follow the cursor.
   ────────────────────────────────────────────────────────── */
export function WavefieldFallback() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const mobile = useIsMobile()

  useEffect(() => {
    const cv = ref.current
    const ctx = cv && cv.getContext('2d')
    if (!ctx) return undefined
    console.info(
      '[StickForge] hero renderer: Canvas2D fallback | reducedMotion =',
      reduced,
    )

    const rnd = (n) => {
      const x = Math.sin(n * 127.1) * 43758.5453
      return x - Math.floor(x)
    }
    const sstep = (a, b, x) => {
      const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
      return t * t * (3 - 2 * t)
    }

    const N = mobile ? 12 : 22
    const lines = Array.from({ length: N }, (_, i) => ({
      fan: (rnd(i + 11.13) - 0.5) * 2,
      p1: rnd(i * 1.71 + 3.7) * 6.283,
      p2: rnd(i * 2.93 + 7.31) * 6.283,
      p3: rnd(i * 4.17 + 1.9) * 6.283,
      s: 0.8 + rnd(i * 5.3 + 2.2) * 0.7,
      w: 0.55 + rnd(i * 3.1 + 9.4) * 0.9,
      a: 0.45 + rnd(i * 7.7 + 0.3) * 0.55,
    }))
    const sparks = Array.from(
      { length: mobile ? 50 : 110 },
      (_, i) => ({
        x: rnd(i * 1.3 + 0.7), y: rnd(i * 2.9 + 1.1),
        r: rnd(i * 4.1 + 5.5), ph: rnd(i * 6.7 + 2.3) * 6.283,
      }),
    )

    let W = 0, H = 0, dpr = 1, raf = 0, visible = true
    let t = reduced ? 3.8 : 0
    let last = performance.now()
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, e: 0, on: false }
    let gGlow, gMid, gCore

    const makeGrad = (a) => {
      const g = ctx.createLinearGradient(W * 0.08, 0, W, 0)
      g.addColorStop(0.00, 'rgba(110,40,245,0)')
      g.addColorStop(0.12, `rgba(120,50,250,${a})`)
      g.addColorStop(0.60, `rgba(190,100,255,${a})`)
      g.addColorStop(0.88, `rgba(225,150,255,${a})`)
      g.addColorStop(1.00, 'rgba(225,150,255,0)')
      return g
    }

    const resize = () => {
      const r = cv.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2)
      W = Math.max(1, r.width)
      H = Math.max(1, r.height)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      gGlow = makeGrad(0.10)
      gMid = makeGrad(0.30)
      gCore = makeGrad(0.95)
      if (reduced) render()
    }

    const render = () => {
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const ox = W * 0.08
      const span = W - ox
      const cy = H * 0.5
      const fanPx = H * 0.36
      const ampPx = H * 0.085
      const R = (mobile ? 120 : 170) * (1 + ptr.e * 0.5)
      const step = 10
      const cols = Math.ceil(span / step) + 1

      for (let li = 0; li < N; li++) {
        const L = lines[li]
        const xs = new Float32Array(cols)
        const ys = new Float32Array(cols)
        const fs = new Float32Array(cols)
        for (let c = 0; c < cols; c++) {
          const x = ox + Math.min(c * step, span)
          const u = (x - ox) / span
          const env = sstep(0, 0.2, u)
          let y = cy + L.fan * fanPx * Math.pow(u, 1.35)
          y += env * ampPx * (0.6 + 0.4 * L.a) * (
            Math.sin(u * 3.2 - t * 1.1 * L.s * 1.5 + L.p1) * 0.55 +
            Math.sin(u * 6.5 - t * L.s * 1.5 + L.p3) * 0.5 +
            Math.sin(u * 12 - t * L.s * 2.0 + L.p1) * 0.26 +
            Math.sin(u * 21 - t * L.s * 2.6 + L.p2) * 0.12
          )
          y += Math.sin(t * 0.35 + L.p1) * 6
          const dx = x - ptr.x
          const dy = y - ptr.y
          const d2 = dx * dx + dy * dy
          const f = ptr.on ? Math.exp(-d2 / (R * R)) : 0
          y += f * Math.sin(Math.sqrt(d2) * 0.06 - t * 5)
             * (12 + 26 * ptr.e)
          xs[c] = x; ys[c] = y; fs[c] = f
        }
        const path = new Path2D()
        path.moveTo(xs[0], ys[0])
        for (let c = 1; c < cols; c++) path.lineTo(xs[c], ys[c])
        ctx.globalAlpha = L.a
        ctx.strokeStyle = gGlow; ctx.lineWidth = 9 * L.w; ctx.stroke(path)
        ctx.strokeStyle = gMid; ctx.lineWidth = 3.6 * L.w; ctx.stroke(path)
        ctx.strokeStyle = gCore; ctx.lineWidth = 1.5 * L.w; ctx.stroke(path)
        ctx.globalAlpha = 1
        if (ptr.on) {
          for (let c = 1; c < cols; c++) {
            const f = fs[c]
            if (f < 0.05) continue
            ctx.lineCap = 'butt'
            ctx.beginPath()
            ctx.moveTo(xs[c - 1], ys[c - 1])
            ctx.lineTo(xs[c], ys[c])
            ctx.strokeStyle =
              `rgba(150,55,255,${Math.min(f, 1) * 0.5})`
            ctx.lineWidth = 2 + f * (2.5 + ptr.e * 3.5)
            ctx.stroke()
            ctx.strokeStyle = `rgba(235,190,255,${f * 0.28})`
            ctx.lineWidth = 1
            ctx.stroke()
            ctx.lineCap = 'round'
          }
        }
      }

      for (const sp of sparks) {
        let x = ox + sp.x * span * 1.05 + Math.sin(t * 0.4 + sp.ph) * 14
        let y = H * (0.1 + sp.y * 0.8) + Math.cos(t * 0.5 + sp.ph) * 12
        let f = 0
        if (ptr.on) {
          const dx = x - ptr.x, dy = y - ptr.y
          f = Math.exp((dx * dx + dy * dy) / -(R * R * 0.8))
          const a = Math.atan2(dy, dx) + f * (0.9 + ptr.e * 1.6)
          const d = Math.hypot(dx, dy) * (1 + f * 0.15)
          x = ptr.x + Math.cos(a) * d
          y = ptr.y + Math.sin(a) * d
        }
        const tw = 0.7 + 0.3 * Math.sin(t * 9 + sp.ph * 12)
        const al = Math.min(0.12 + f * (0.5 + ptr.e) * tw, 1)
        ctx.fillStyle = sp.r > 0.5
          ? `rgba(235,150,255,${al})` : `rgba(150,80,255,${al})`
        ctx.beginPath()
        ctx.arc(x, y, (1 + sp.r * 1.6) * (1 + f * 1.8), 0, 6.283)
        ctx.fill()
      }

      if (ptr.on) {
        const blob = (cx, cy2, rad, c0, a0) => {
          const g = ctx.createRadialGradient(cx, cy2, 0, cx, cy2, rad)
          g.addColorStop(0, `rgba(${c0},${a0})`)
          g.addColorStop(0.45, `rgba(${c0},${a0 * 0.35})`)
          g.addColorStop(1, `rgba(${c0},0)`)
          ctx.fillStyle = g
          ctx.fillRect(cx - rad, cy2 - rad, rad * 2, rad * 2)
        }
        const p = 0.22 + ptr.e * 0.5
        blob(ptr.x, ptr.y, R * 1.7, '110,40,235', p)
        for (let i = 0; i < 3; i++) {
          const ang = t * 0.9 + i * 2.094
          blob(
            ptr.x + Math.cos(ang) * R * 0.38 * (1 + ptr.e),
            ptr.y + Math.sin(ang * 1.3) * R * 0.30,
            R * 0.75,
            i === 1 ? '225,110,255' : '165,70,255',
            0.18 + ptr.e * 0.4,
          )
        }
        blob(ptr.x, ptr.y, R * 0.35, '245,205,255', 0.25 + ptr.e * 0.45)
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!reduced) t += dt
      const k = 1 - Math.exp(-12 * dt)
      const px = ptr.x, py = ptr.y
      ptr.x += (ptr.tx - ptr.x) * k
      ptr.y += (ptr.ty - ptr.y) * k
      const speed = Math.hypot(ptr.tx - px, ptr.ty - py)
        / Math.max(dt, 1e-3)
      const want = Math.min(speed / 2200, 1)
      ptr.e += (want - ptr.e) * (1 - Math.exp(-(want > ptr.e ? 10 : 2) * dt))
      if (visible) render()
      raf = requestAnimationFrame(loop)
    }

    let pending = false
    const onMove = (e) => {
      const r = cv.getBoundingClientRect()
      ptr.tx = e.clientX - r.left
      ptr.ty = e.clientY - r.top
      if (!ptr.on) { ptr.x = ptr.tx; ptr.y = ptr.ty }
      ptr.on = true
      if (reduced && !pending) {
        pending = true
        requestAnimationFrame(() => {
          pending = false
          ptr.x = ptr.tx; ptr.y = ptr.ty; ptr.e = 0.3
          render()
        })
      }
    }

    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    const io = new IntersectionObserver(
      ([en]) => { visible = en.isIntersecting },
      { threshold: 0 },
    )
    io.observe(cv)
    window.addEventListener('pointermove', onMove, { passive: true })
    resize()
    if (!reduced) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [reduced, mobile])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full pointer-events-none"
    />
  )
}