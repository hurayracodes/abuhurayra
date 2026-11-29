import { useEffect, useRef } from "react"
import * as THREE from "three"

// ── Change the smoke here ──
const COLOR = [0.86, 0.68, 0.76] // soft pink grey (r, g, b from 0 to 1)
const OPACITY = 0.44 // how visible (0 to 1)
const SIZE = 0.045 // thickness of the smoke trail
const AMOUNT = 0.34 // how much smoke each movement adds
const FADE = 1.5 // bigger = disappears faster
const SWIRL = 22 // bigger = more curls
const PUSH = 5200 // how strongly the mouse pushes the smoke
const IDLE_STOP = 5 // seconds without movement before the effect sleeps

const vertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`
const head = `precision highp float; varying vec2 vUv; uniform vec2 texel;`

// Each shader is one step of a small fluid simulation
const SHADERS = {
  // add smoke / force along the line the mouse travelled
  splat: `${head}
    uniform sampler2D source; uniform vec2 from, to; uniform vec3 value; uniform float radius, aspect;
    void main() {
      vec2 s = vec2(aspect, 1.0);
      vec2 p = vUv * s, a = from * s, b = to * s, ab = b - a;
      float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
      float d = length(p - a - ab * h);
      gl_FragColor = vec4(texture2D(source, vUv).xyz + value * exp(-d * d / (radius * radius)), 1.0);
    }`,
  // move everything along the flow
  advect: `${head}
    uniform sampler2D velocity, source; uniform vec2 flowTexel; uniform float dt, fade;
    void main() {
      vec2 from = vUv - dt * texture2D(velocity, vUv).xy * flowTexel;
      gl_FragColor = texture2D(source, from) * exp(-fade * dt);
    }`,
  curl: `${head}
    uniform sampler2D velocity;
    void main() {
      float l = texture2D(velocity, vUv - vec2(texel.x, 0.0)).y;
      float r = texture2D(velocity, vUv + vec2(texel.x, 0.0)).y;
      float b = texture2D(velocity, vUv - vec2(0.0, texel.y)).x;
      float t = texture2D(velocity, vUv + vec2(0.0, texel.y)).x;
      gl_FragColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
    }`,
  swirl: `${head}
    uniform sampler2D velocity, curl; uniform float strength, dt;
    void main() {
      float l = texture2D(curl, vUv - vec2(texel.x, 0.0)).x;
      float r = texture2D(curl, vUv + vec2(texel.x, 0.0)).x;
      float b = texture2D(curl, vUv - vec2(0.0, texel.y)).x;
      float t = texture2D(curl, vUv + vec2(0.0, texel.y)).x;
      float c = texture2D(curl, vUv).x;
      vec2 f = 0.5 * vec2(abs(t) - abs(b), abs(l) - abs(r));
      f /= length(f) + 1e-4;
      vec2 v = texture2D(velocity, vUv).xy + f * strength * c * dt;
      gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
    }`,
  divergence: `${head}
    uniform sampler2D velocity;
    void main() {
      float l = texture2D(velocity, vUv - vec2(texel.x, 0.0)).x;
      float r = texture2D(velocity, vUv + vec2(texel.x, 0.0)).x;
      float b = texture2D(velocity, vUv - vec2(0.0, texel.y)).y;
      float t = texture2D(velocity, vUv + vec2(0.0, texel.y)).y;
      gl_FragColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
    }`,
  pressure: `${head}
    uniform sampler2D pressure, divergence;
    void main() {
      float l = texture2D(pressure, vUv - vec2(texel.x, 0.0)).x;
      float r = texture2D(pressure, vUv + vec2(texel.x, 0.0)).x;
      float b = texture2D(pressure, vUv - vec2(0.0, texel.y)).x;
      float t = texture2D(pressure, vUv + vec2(0.0, texel.y)).x;
      gl_FragColor = vec4((l + r + b + t - texture2D(divergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
    }`,
  subtract: `${head}
    uniform sampler2D pressure, velocity;
    void main() {
      float l = texture2D(pressure, vUv - vec2(texel.x, 0.0)).x;
      float r = texture2D(pressure, vUv + vec2(texel.x, 0.0)).x;
      float b = texture2D(pressure, vUv - vec2(0.0, texel.y)).x;
      float t = texture2D(pressure, vUv + vec2(0.0, texel.y)).x;
      gl_FragColor = vec4(texture2D(velocity, vUv).xy - 0.5 * vec2(r - l, t - b), 0.0, 1.0);
    }`,
  // draw the smoke, with a little light and shadow on the folds
  show: `${head}
    uniform sampler2D smoke; uniform vec3 color; uniform float opacity;
    void main() {
      float d = texture2D(smoke, vUv).x;
      float dx = texture2D(smoke, vUv + vec2(texel.x * 3.0, 0.0)).x - d;
      float dy = texture2D(smoke, vUv + vec2(0.0, texel.y * 3.0)).x - d;
      float light = clamp(1.0 + (dy - dx) * 1.6, 0.65, 1.35);
      float a = (1.0 - exp(-d * 0.9)) * opacity;
      gl_FragColor = vec4(color * light * a, a);
    }`,
}

/** Flowing smoke that follows the cursor. Add <CursorSmoke /> once on the page. */
function CursorSmoke() {
  const box = useRef(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, depth: false })
    } catch {
      return // no WebGL: site works without smoke
    }
    const canvas = renderer.domElement
    canvas.style.cssText = "width:100%;height:100%;display:block"
    box.current.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.Camera()
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
    quad.frustumCulled = false
    scene.add(quad)

    const mats = {}
    for (const [name, fragmentShader] of Object.entries(SHADERS)) {
      mats[name] = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader,
        uniforms: { texel: { value: new THREE.Vector2() } },
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
      })
    }

    // run one shader into a target (null = the screen)
    const run = (name, target, values, size) => {
      const m = mats[name]
      for (const [key, value] of Object.entries(values)) {
        if (m.uniforms[key]) m.uniforms[key].value = value
        else {
          m.uniforms[key] = { value }
          m.needsUpdate = true
        }
      }
      m.uniforms.texel.value.set(1 / size.x, 1 / size.y)
      quad.material = m
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
    }

    const makeTarget = (s) =>
      new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, depthBuffer: false })
    // a pair of textures: read from one, write to the other
    const makePair = (s) => {
      const pair = { read: makeTarget(s), write: makeTarget(s) }
      pair.swap = () => ([pair.read, pair.write] = [pair.write, pair.read])
      return pair
    }

    const simSize = new THREE.Vector2()
    const dyeSize = new THREE.Vector2()
    const flowTexel = new THREE.Vector2()
    let vel, dye, pres, div, curl
    let aspect = 1

    const free = () => [vel?.read, vel?.write, dye?.read, dye?.write, pres?.read, pres?.write, div, curl].forEach((t) => t?.dispose())

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      aspect = w / h
      renderer.setSize(Math.round(w / 2), Math.round(h / 2), false)
      simSize.set(Math.round(128 * Math.max(1, aspect)), Math.round(128 * Math.max(1, 1 / aspect)))
      dyeSize.copy(simSize).multiplyScalar(3)
      flowTexel.set(1 / simSize.x, 1 / simSize.y)
      free()
      vel = makePair(simSize)
      pres = makePair(simSize)
      dye = makePair(dyeSize)
      div = makeTarget(simSize)
      curl = makeTarget(simSize)
    }

    const mouse = new THREE.Vector2()
    const prev = new THREE.Vector2()
    let seen = false
    let moved = false
    let idle = 0
    let frame = 0
    let before = 0

    const step = (now) => {
      const dt = Math.min((now - before) / 1000, 0.033)
      before = now
      idle += dt

      if (moved) {
        const dx = mouse.x - prev.x
        const dy = mouse.y - prev.y
        const speed = Math.min(1, Math.hypot(dx * aspect, dy) * 25)
        const line = { from: prev.clone(), to: mouse.clone(), aspect }
        run("splat", vel.write, { ...line, source: vel.read.texture, radius: SIZE * 0.8, value: new THREE.Vector3(dx * PUSH, dy * PUSH, 0) }, simSize)
        vel.swap()
        run("splat", dye.write, { ...line, source: dye.read.texture, radius: SIZE, value: new THREE.Vector3(AMOUNT * speed, 0, 0) }, dyeSize)
        dye.swap()
        prev.copy(mouse)
        moved = false
      }

      run("curl", curl, { velocity: vel.read.texture }, simSize)
      run("swirl", vel.write, { velocity: vel.read.texture, curl: curl.texture, strength: SWIRL, dt }, simSize)
      vel.swap()
      run("divergence", div, { velocity: vel.read.texture }, simSize)
      for (let i = 0; i < 18; i++) {
        run("pressure", pres.write, { pressure: pres.read.texture, divergence: div.texture }, simSize)
        pres.swap()
      }
      run("subtract", vel.write, { pressure: pres.read.texture, velocity: vel.read.texture }, simSize)
      vel.swap()
      run("advect", vel.write, { velocity: vel.read.texture, source: vel.read.texture, flowTexel, dt, fade: 0.8 }, simSize)
      vel.swap()
      run("advect", dye.write, { velocity: vel.read.texture, source: dye.read.texture, flowTexel, dt, fade: FADE }, dyeSize)
      dye.swap()
      run("show", null, { smoke: dye.read.texture, color: new THREE.Vector3(...COLOR), opacity: OPACITY }, dyeSize)

      if (idle < IDLE_STOP) frame = requestAnimationFrame(step)
      else {
        frame = 0
        renderer.setRenderTarget(null)
        renderer.clear()
      }
    }

    const move = (e) => {
      mouse.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight)
      if (!seen) {
        prev.copy(mouse)
        seen = true
        return
      }
      moved = true
      idle = 0
      if (!frame) {
        before = performance.now()
        frame = requestAnimationFrame(step)
      }
    }
    const leave = () => (seen = false)

    resize()
    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
      free()
      Object.values(mats).forEach((m) => m.dispose())
      quad.geometry.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [])

  return <div ref={box} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 mix-blend-screen" />
}

export default CursorSmoke