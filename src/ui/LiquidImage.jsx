import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

// ── Change the photo effect here ──
const STRENGTH = 0.34 // how far the pixels stretch
const BRUSH = 0.16 // size of the area around the cursor
const RECOVER = 1.8 // bigger = photo becomes normal faster
const COLOR_SPLIT = 0.16 // purple / green edges
const GRAIN = 0.11 // rough, torn pixel look

const GRID = 64 // resolution of the "push" map
const PAD = 0.12 // extra room so pixels can spill outside the photo

const vertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`
const fragment = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D photo, push;
  uniform vec2 cover;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
  }

  // colour of the photo at a point, transparent outside the square
  vec4 look(vec2 p) {
    float inside = step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0);
    return texture2D(photo, (p - 0.5) * cover + 0.5) * inside;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * ${(1 + PAD * 2).toFixed(3)} + 0.5;
    vec2 f = (texture2D(push, vUv).rg * 255.0 - 128.0) / 127.0;
    float m = length(f);

    vec2 wave = vec2(noise(uv * 18.0), noise(uv * 18.0 + 7.3)) - 0.5;
    vec2 grain = vec2(hash(floor(uv * 190.0)), hash(floor(uv * 190.0) + 3.1)) - 0.5;
    vec2 off = f * ${STRENGTH.toFixed(3)} + (wave * 0.9 + grain) * m * ${GRAIN.toFixed(3)};

    vec4 r = look(uv - off * ${(1 + COLOR_SPLIT).toFixed(3)});
    vec4 g = look(uv - off);
    vec4 b = look(uv - off * ${(1 - COLOR_SPLIT).toFixed(3)});
    float a = max(r.a, max(g.a, b.a));
    gl_FragColor = vec4(r.r, g.g, b.b, a);
  }
`

/** Photo that melts and tears when the cursor moves over it. pulse: change it to shake once */
function LiquidImage({ src, alt, pulse = 0 }) {
  const box = useRef(null)
  const api = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, premultipliedAlpha: false })
    } catch {
      return // no WebGL: the normal image stays
    }
    const host = box.current
    const canvas = renderer.domElement
    canvas.style.cssText = `position:absolute;left:${-PAD * 100}%;top:${-PAD * 100}%;width:${100 + PAD * 200}%;height:${100 + PAD * 200}%;pointer-events:none`
    host.appendChild(canvas)

    const flow = new Float32Array(GRID * GRID * 2)
    const bytes = new Uint8Array(GRID * GRID * 4)
    const push = new THREE.DataTexture(bytes, GRID, GRID)
    push.magFilter = push.minFilter = THREE.LinearFilter

    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { photo: { value: null }, push: { value: push }, cover: { value: new THREE.Vector2(1, 1) } },
      blending: THREE.NoBlending,
    })
    const scene = new THREE.Scene()
    const geometry = new THREE.PlaneGeometry(2, 2)
    scene.add(new THREE.Mesh(geometry, material))
    const camera = new THREE.Camera()

    let frame = 0
    let before = 0
    let alive = true

    const draw = (now) => {
      frame = 0
      const dt = Math.min((now - before) / 1000, 0.05)
      before = now
      const keep = Math.exp(-RECOVER * dt)
      let energy = 0
      for (let i = 0; i < GRID * GRID; i++) {
        const x = (flow[i * 2] *= keep)
        const y = (flow[i * 2 + 1] *= keep)
        energy = Math.max(energy, Math.abs(x), Math.abs(y))
        bytes[i * 4] = 128 + Math.round(x * 127)
        bytes[i * 4 + 1] = 128 + Math.round(y * 127)
      }
      if (energy < 0.008) {
        flow.fill(0)
        for (let i = 0; i < GRID * GRID; i++) bytes[i * 4] = bytes[i * 4 + 1] = 128
      }
      push.needsUpdate = true
      if (!material.uniforms.photo.value) return
      renderer.render(scene, camera)
      if (energy >= 0.008) frame = requestAnimationFrame(draw)
    }
    const wake = () => {
      if (!frame && alive) {
        before = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }

    // add a push around point (u, v), both 0 to 1
    const stamp = (u, v, fx, fy, radius) => {
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          const d = Math.hypot((x + 0.5) / GRID - u, (y + 0.5) / GRID - v) / radius
          if (d >= 1) continue
          const w = (1 - d) * (1 - d)
          const i = (y * GRID + x) * 2
          flow[i] = Math.max(-1, Math.min(1, flow[i] + fx * w))
          flow[i + 1] = Math.max(-1, Math.min(1, flow[i + 1] + fy * w))
        }
      }
    }

    let last = null
    const move = (e) => {
      const r = canvas.getBoundingClientRect()
      const u = (e.clientX - r.left) / r.width
      const v = 1 - (e.clientY - r.top) / r.height
      if (u < 0 || u > 1 || v < 0 || v > 1) return (last = null)
      if (last) {
        const du = u - last.u
        const dv = v - last.v
        const steps = Math.min(6, 1 + Math.floor(Math.hypot(du, dv) / 0.04))
        for (let i = 1; i <= steps; i++) {
          stamp(last.u + (du * i) / steps, last.v + (dv * i) / steps, (du * 9) / steps, (dv * 9) / steps, BRUSH)
        }
        wake()
      }
      last = { u, v }
    }

    const resize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
      wake()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    window.addEventListener("pointermove", move, { passive: true })

    const loader = new THREE.TextureLoader()
    api.current = {
      load(url) {
        loader.load(url, (texture) => {
          if (!alive) return texture.dispose()
          const { width, height } = texture.image
          const ratio = width / height
          material.uniforms.cover.value.set(Math.min(1, 1 / ratio), Math.min(1, ratio))
          material.uniforms.photo.value?.dispose()
          material.uniforms.photo.value = texture
          renderer.render(scene, camera)
          setReady(true)
          wake()
        })
      },
      shake() {
        for (let i = 0; i < 7; i++) {
          const angle = Math.random() * Math.PI * 2
          stamp(0.25 + Math.random() * 0.5, 0.25 + Math.random() * 0.5, Math.cos(angle), Math.sin(angle) * 0.4, 0.3)
        }
        wake()
      },
    }

    return () => {
      alive = false
      api.current = null
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener("pointermove", move)
      material.uniforms.photo.value?.dispose()
      push.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      setReady(false)
    }
  }, [])

  useEffect(() => api.current?.load(src), [src])
  useEffect(() => {
    if (pulse) api.current?.shake()
  }, [pulse])

  return (
    <span ref={box} className="absolute inset-0 block">
      <img src={src} alt={alt} className={`h-full w-full object-cover ${ready ? "opacity-0" : ""}`} />
    </span>
  )
}

export default LiquidImage