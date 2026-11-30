import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import "@fontsource/bebas-neue" // same fonts as the top navigation
import "@fontsource/pirata-one"

// ── Change the melting effect here ──
const STRENGTH = 0.22 // how far the letters stretch
const DRIP = 0.2 // how far they drip downwards
const BRUSH = 0.22 // size of the area around the cursor
const RECOVER = 1.5 // bigger = text becomes normal faster
const COLOR_SPLIT = 0.18 // coloured edges
const GRAIN = 0.07 // rough, torn pixel look

const COLOR = "#f3c6d6" // pink, same as the top navigation
const GRID_X = 96 // resolution of the "push" map
const GRID_Y = 64
const PAD = 0.28 // extra room around the text (in font size) so it can spill out

const vertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`
const fragment = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D words, push;
  uniform float aspect;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
  }

  void main() {
    vec2 shape = vec2(aspect, 1.0);
    vec2 p = vUv * shape;
    vec2 f = (texture2D(push, vUv).rg * 255.0 - 128.0) / 127.0;
    float m = length(f);

    vec2 wave = vec2(noise(p * 14.0), noise(p * 14.0 + 7.3)) - 0.5;
    vec2 grain = vec2(hash(floor(p * 170.0)), hash(floor(p * 170.0) + 3.1)) - 0.5;
    vec2 off = f * ${STRENGTH.toFixed(3)} + (wave * 0.9 + grain) * m * ${GRAIN.toFixed(3)};
    off.y -= m * noise(vec2(p.x * 24.0, 1.7)) * ${DRIP.toFixed(3)}; // melting streaks
    off /= shape;

    vec4 r = texture2D(words, vUv - off * ${(1 + COLOR_SPLIT).toFixed(3)});
    vec4 g = texture2D(words, vUv - off);
    vec4 b = texture2D(words, vUv - off * ${(1 - COLOR_SPLIT).toFixed(3)});
    gl_FragColor = vec4(r.r, g.g, b.b, max(r.a, max(g.a, b.a)));
  }
`

/** Big words that melt when the cursor moves over them (or when tapped) */
function LiquidText({ lines, className = "" }) {
  const box = useRef(null)
  const [ready, setReady] = useState(false)
  const text = lines.join("|")

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, premultipliedAlpha: false })
    } catch {
      return // no WebGL: the normal text stays
    }
    const host = box.current
    const canvas = renderer.domElement
    canvas.setAttribute("aria-hidden", "true")
    canvas.style.cssText = "position:absolute;pointer-events:none;max-width:none"
    host.appendChild(canvas)

    const flow = new Float32Array(GRID_X * GRID_Y * 2)
    const bytes = new Uint8Array(GRID_X * GRID_Y * 4)
    const push = new THREE.DataTexture(bytes, GRID_X, GRID_Y)
    push.magFilter = push.minFilter = THREE.LinearFilter

    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { words: { value: null }, push: { value: push }, aspect: { value: 1 } },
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
      const dt = Math.min(Math.max(now - before, 0) / 1000, 0.05)
      before = now
      const keep = Math.exp(-RECOVER * dt)
      let energy = 0
      for (let i = 0; i < GRID_X * GRID_Y; i++) {
        const x = (flow[i * 2] *= keep)
        const y = (flow[i * 2 + 1] *= keep)
        energy = Math.max(energy, Math.abs(x), Math.abs(y))
        bytes[i * 4] = 128 + Math.round(x * 127)
        bytes[i * 4 + 1] = 128 + Math.round(y * 127)
      }
      if (energy < 0.008) {
        flow.fill(0)
        for (let i = 0; i < GRID_X * GRID_Y; i++) bytes[i * 4] = bytes[i * 4 + 1] = 128
      }
      push.needsUpdate = true
      if (!material.uniforms.words.value) return
      renderer.render(scene, camera)
      if (energy >= 0.008) frame = requestAnimationFrame(draw)
    }
    const wake = () => {
      if (!frame && alive) {
        before = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }

    // paint the words on a hidden canvas, exactly where the HTML text is
    const paint = () => {
      if (!alive || !host.offsetWidth) return
      const pad = Math.round(parseFloat(getComputedStyle(host).fontSize) * PAD)
      const width = host.offsetWidth + pad * 2
      const height = host.offsetHeight + pad * 2
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      const page = document.createElement("canvas")
      page.width = Math.round(width * dpr)
      page.height = Math.round(height * dpr)
      const ctx = page.getContext("2d")
      ctx.scale(dpr, dpr)
      ctx.fillStyle = COLOR
      ctx.shadowColor = "rgba(0,0,0,0.6)"

      host.querySelectorAll("[data-glyph]").forEach((el) => {
        const style = getComputedStyle(el)
        const size = parseFloat(style.fontSize)
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
        ctx.shadowBlur = size * 0.1 * dpr
        ctx.shadowOffsetY = size * 0.025 * dpr
        const word = el.textContent.toUpperCase()
        const ascent = ctx.measureText(word).fontBoundingBoxAscent
        ctx.fillText(word, pad + el.offsetLeft, pad + el.offsetTop + ascent)
      })

      const texture = new THREE.CanvasTexture(page)
      texture.minFilter = THREE.LinearFilter
      texture.generateMipmaps = false
      material.uniforms.words.value?.dispose()
      material.uniforms.words.value = texture
      material.uniforms.aspect.value = width / height

      Object.assign(canvas.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${width}px`, height: `${height}px` })
      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height, false)
      renderer.render(scene, camera)
      setReady(true)
      wake()
    }

    // add a push around point (u, v), both 0 to 1
    const stamp = (u, v, fx, fy) => {
      const aspect = material.uniforms.aspect.value
      for (let y = 0; y < GRID_Y; y++) {
        for (let x = 0; x < GRID_X; x++) {
          const d = Math.hypot(((x + 0.5) / GRID_X - u) * aspect, (y + 0.5) / GRID_Y - v) / BRUSH
          if (d >= 1) continue
          const w = (1 - d) * (1 - d)
          const i = (y * GRID_X + x) * 2
          flow[i] = Math.max(-1, Math.min(1, flow[i] + fx * w))
          flow[i + 1] = Math.max(-1, Math.min(1, flow[i + 1] + fy * w))
        }
      }
    }

    // where is the pointer on the canvas?
    const locate = (e) => {
      const r = canvas.getBoundingClientRect()
      const u = (e.clientX - r.left) / r.width
      const v = 1 - (e.clientY - r.top) / r.height
      return u < 0 || u > 1 || v < 0 || v > 1 ? null : { u, v }
    }

    let last = null
    const move = (e) => {
      const now = locate(e)
      if (now && last) {
        const du = now.u - last.u
        const dv = now.v - last.v
        const dx = du * material.uniforms.aspect.value
        const steps = Math.min(8, 1 + Math.floor(Math.hypot(dx, dv) / 0.05))
        for (let i = 1; i <= steps; i++) {
          stamp(last.u + (du * i) / steps, last.v + (dv * i) / steps, (dx * 9) / steps, (dv * 9) / steps)
        }
        wake()
      }
      last = now
    }
    const tap = (e) => {
      const hit = locate(e)
      last = hit
      if (!hit) return
      for (let i = 0; i < 6; i++) {
        const angle = Math.random() * Math.PI * 2
        stamp(hit.u + (Math.random() - 0.5) * 0.2, hit.v + (Math.random() - 0.5) * 0.2, Math.cos(angle), Math.sin(angle) * 0.5)
      }
      wake()
    }

    // if the browser drops WebGL, show the normal text again
    const lost = () => setReady(false)
    canvas.addEventListener("webglcontextlost", lost)
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", tap, { passive: true })

    const ro = new ResizeObserver(paint)
    Promise.all([
      document.fonts.load('100px "Bebas Neue"'),
      document.fonts.load('100px "Pirata One"'),
    ]).finally(() => alive && ro.observe(host))

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      ro.disconnect()
      canvas.removeEventListener("webglcontextlost", lost)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", tap)
      material.uniforms.words.value?.dispose()
      push.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      setReady(false)
    }
  }, [text])

  return (
    <span
      ref={box}
      className={`relative block w-fit uppercase leading-[0.88] ${className}`}
      style={{ fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400, color: COLOR }}
    >
      {/* normal text: sets the size, and is shown if the effect cannot run */}
      <span
        aria-hidden="true"
        className={`block ${ready ? "opacity-0" : ""}`}
        style={{ textShadow: "0 0.025em 0.1em rgba(0,0,0,0.6)" }}
      >
        {lines.map((line) => (
          <span key={line} className="block whitespace-nowrap">
            {/* gothic first letter */}
            <span data-glyph style={{ fontFamily: '"Pirata One", serif', fontSize: "1.07em" }}>
              {line[0]}
            </span>
            <span data-glyph>{line.slice(1)}</span>
          </span>
        ))}
      </span>
    </span>
  )
}

export default LiquidText