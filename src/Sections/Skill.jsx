import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import "@fontsource/bebas-neue" // same fonts as the top navigation
import "@fontsource/pirata-one"

// ── Edit your skills here ──
const SKILLS = [
  "React",
  "JavaScript",
  "TypeScript",
  "Tailwind CSS",
  "MongoDB",
  "Mongoose",
  "HTML",
  "CSS",
  "Git",
  "GitHub",
  "Vercel",
  "Render",
  "VS Code",
  "Postman",
]

// ── Movement ──
const SPEED = 60 // how fast the words move up (pixels per second)
const HOVER_SPEED = 0.35 // speed while the mouse is on the section (1 = no change)
const BULGE = 1 // 0 = no bending while dragging

// ── Curve ──
const CURVE = 0.97 // how round the "drum" is (0.5 to 0.99)
const DEPTH = 0.34 // how much smaller the words get at top and bottom
const TWIST = 0.26 // how much the top lines tilt

// ── Melt on hover ──
const MELT_PUSH = 70 // how far the cursor pushes the letters (px)
const MELT_DRIP = 60 // how far they drip down (px)
const MELT_SIZE = 0.14 // area around the cursor (part of the section height)
const RECOVER = 1.7 // bigger = text becomes normal faster

const GRID = 64 // resolution of the "push" map

const vertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const fragment = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D words, push;
  uniform vec2 view, strip, mouse;
  uniform float scroll, bend, time, hover;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
  }

  // screen pixel -> pixel of the word list, wrapped around a drum
  vec2 place(vec2 p) {
    const float K = ${CURVE.toFixed(3)};
    float n = (p.y - view.y * 0.5) / (view.y * 0.5);
    float angle = asin(clamp(n * K, -0.999, 0.999));
    float c = cos(angle);
    float top = max(-n, 0.0);
    float low = max(n, 0.0);

    float x = p.x - view.x * 0.5 - top * top * view.x * 0.05;
    float wide = (1.0 - ${DEPTH.toFixed(3)} * (1.0 - c)) * (1.0 + abs(bend) * 0.22 * c * c);
    float u = x / wide;

    float tilt = ${TWIST.toFixed(3)} * pow(top, 2.2) + 0.07 * low * low * low;
    float s = scroll + view.y * 0.5 / K * angle + x * tilt;
    float h = clamp(u / (strip.x * 0.5), -1.0, 1.0);
    s -= bend * 46.0 * (1.0 - h * h) * c; // the lines bow while moving fast
    return vec2(u, s);
  }

  vec2 toUv(vec2 q) { return vec2(0.5 + q.x / strip.x, q.y / strip.y); }

  void main() {
    vec2 p = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
    float n = (p.y - view.y * 0.5) / (view.y * 0.5);

    // push from the moving cursor
    vec2 f = (texture2D(push, vUv).rg * 255.0 - 128.0) / 127.0;
    float m = length(f);
    // soft area around a resting cursor
    vec2 away = (p - mouse) * vec2(0.45, 1.0) / (view.y * ${MELT_SIZE.toFixed(3)});
    float h = hover * smoothstep(1.0, 0.0, length(away));

    vec2 d = p + vec2(-f.x, f.y) * ${MELT_PUSH.toFixed(1)};
    float streak = noise(vec2(p.x * 0.07, time * 0.9));
    d.y -= (m + h * 0.75) * streak * streak * ${MELT_DRIP.toFixed(1)}; // dripping
    d.x += (noise(vec2(p.y * 0.09, time * 2.2)) - 0.5) * (h * 20.0 + m * 14.0);
    d += (vec2(hash(floor(p / 3.0)), hash(floor(p / 3.0) + 7.0)) - 0.5) * m * 14.0; // torn pixels

    vec2 q = place(d);
    // short glitch lines near the cursor
    float slice = floor(q.y / 4.0);
    float beat = floor(time * 14.0);
    q.x += h * step(0.78, hash(vec2(slice, beat))) * (hash(vec2(beat, slice)) - 0.5) * 38.0;

    float split = 0.8 + n * n * n * n * 5.0 + abs(bend) * 5.0 + (m + h) * 9.0;
    vec2 uv = toUv(q);
    vec2 side = vec2(split / strip.x, 0.0);
    float inside = step(abs(uv.x - 0.5), 0.5);

    vec3 letters = vec3(
      texture2D(words, uv + side).a,
      texture2D(words, uv).a,
      texture2D(words, uv - side).a
    );
    float glow = texture2D(words, uv, 3.5).a * 0.55 + texture2D(words, uv, 5.5).a * 0.5;

    vec3 cream = vec3(1.0, 0.96, 0.93);
    vec3 pink = vec3(0.953, 0.776, 0.839);
    vec3 colour = letters * mix(cream, pink, clamp(h * 1.5 + m, 0.0, 1.0)) + glow * pink * 0.38;

    float fade = 1.0 - smoothstep(0.7, 1.0, abs(n));
    float light = mix(0.5, 1.0, cos(asin(clamp(n * 0.97, -0.999, 0.999))));
    gl_FragColor = vec4(colour * fade * light * inside, 1.0);
  }
`

// draw all skill names into one tall picture
function paintWords(width, height) {
  const row = Math.min(Math.max(height / 6.2, 64), 132)
  let size = Math.min(row * 0.66, 90)

  const page = document.createElement("canvas")
  const ctx = page.getContext("2d")
  const plain = () => `${size}px "Bebas Neue", sans-serif`
  // gothic capital (not for V: it looks like a U in this font)
  const capital = (letter) =>
    letter === "V" ? `${size * 1.07}px "Bebas Neue", sans-serif` : `${size * 1.07}px "Pirata One", serif`

  // each word: gothic first letter + the rest
  const parts = SKILLS.map((skill) =>
    skill.toUpperCase().split(" ").map((word) => [word[0], word.slice(1)])
  )
  const measure = (words) =>
    words.reduce((total, [first, rest], i) => {
      ctx.font = capital(first)
      total += ctx.measureText(first).width
      ctx.font = plain()
      return total + ctx.measureText((i < words.length - 1 ? `${rest} ` : rest)).width
    }, 0)

  let widest = Math.max(...parts.map(measure))
  const room = width * 0.82
  if (widest > room) {
    size *= room / widest
    widest = room
  }

  const stripWidth = Math.ceil(widest * 1.2 + 40)
  const stripHeight = Math.ceil(row * SKILLS.length)
  const scale = Math.min(window.devicePixelRatio || 1, 2, 4096 / stripWidth, 4096 / stripHeight)
  page.width = Math.round(stripWidth * scale)
  page.height = Math.round(stripHeight * scale)
  ctx.scale(page.width / stripWidth, page.height / stripHeight)
  ctx.fillStyle = "#fff"
  ctx.textBaseline = "alphabetic"

  parts.forEach((words, line) => {
    let x = (stripWidth - measure(words)) / 2
    const y = row * line + row / 2 + size * 0.36
    words.forEach(([first, rest], i) => {
      ctx.font = capital(first)
      ctx.fillText(first, x, y)
      x += ctx.measureText(first).width
      ctx.font = plain()
      const tail = i < words.length - 1 ? `${rest} ` : rest
      ctx.fillText(tail, x, y)
      x += ctx.measureText(tail).width
    })
  })

  return { page, stripWidth, stripHeight }
}

/** One screen of skill names that keep moving upward. Page scroll is not used. */
function Skill() {
  const box = useRef(null)
  const badge = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // people who turned animations off get the plain list
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false })
    } catch {
      return // no WebGL: the plain list stays
    }
    const host = box.current
    const canvas = renderer.domElement
    canvas.setAttribute("aria-hidden", "true")
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%"
    host.prepend(canvas)

    const flow = new Float32Array(GRID * GRID * 2)
    const bytes = new Uint8Array(GRID * GRID * 4).fill(128)
    const push = new THREE.DataTexture(bytes, GRID, GRID)
    push.magFilter = push.minFilter = THREE.LinearFilter
    push.needsUpdate = true

    const uniforms = {
      words: { value: null },
      push: { value: push },
      view: { value: new THREE.Vector2(1, 1) },
      strip: { value: new THREE.Vector2(1, 1) },
      mouse: { value: new THREE.Vector2(-999, -999) },
      scroll: { value: 0 },
      bend: { value: 0 },
      time: { value: 0 },
      hover: { value: 0 },
    }
    const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms })
    const geometry = new THREE.PlaneGeometry(2, 2)
    const scene = new THREE.Scene()
    scene.add(new THREE.Mesh(geometry, material))
    const camera = new THREE.Camera()

    let alive = true
    let visible = false
    let frame = 0
    let before = 0
    let scroll = 0
    let flung = 0 // extra speed after a drag
    let over = false // mouse is on the section
    let holdUntil = 0 // keeps the melt a moment after a tap
    let drag = null
    let last = null
    let stirred = false

    const paint = () => {
      const width = host.offsetWidth
      const height = host.offsetHeight
      if (!alive || !width || !height) return
      const { page, stripWidth, stripHeight } = paintWords(width, height)
      const texture = new THREE.CanvasTexture(page)
      texture.flipY = false
      texture.wrapT = THREE.RepeatWrapping // the list never ends
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.anisotropy = 4
      uniforms.words.value?.dispose()
      uniforms.words.value = texture
      uniforms.view.value.set(width, height)
      uniforms.strip.value.set(stripWidth, stripHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(width, height, false)
      renderer.render(scene, camera)
      setReady(true)
    }

    const draw = (now) => {
      frame = requestAnimationFrame(draw)
      const dt = Math.min(Math.max(now - before, 0) / 1000, 0.05)
      before = now
      if (!uniforms.words.value || !dt) return

      const old = scroll
      if (!drag) {
        scroll += (SPEED * (over ? HOVER_SPEED : 1) + flung) * dt
        flung *= Math.exp(-2.6 * dt)
      } else {
        scroll += drag.moved
        flung = Math.max(-1800, Math.min(1800, drag.moved / dt))
        drag.moved = 0
      }

      // bulge follows the speed (the normal slow movement has none)
      const speed = (scroll - old) / dt
      const extra = Math.sign(speed) * Math.max(0, Math.abs(speed) - SPEED)
      const target = Math.max(-1, Math.min(1, extra / 900)) * BULGE
      uniforms.bend.value += (target - uniforms.bend.value) * Math.min(1, dt * 9)

      const hovering = over || now < holdUntil ? 1 : 0
      uniforms.hover.value += (hovering - uniforms.hover.value) * Math.min(1, dt * 6)
      uniforms.scroll.value = scroll % uniforms.strip.value.y
      uniforms.time.value += dt

      if (stirred) {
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
          stirred = false
          flow.fill(0)
          bytes.fill(128)
        }
        push.needsUpdate = true
      }
      renderer.render(scene, camera)
    }

    // only animate while the section is on screen
    const run = () => {
      cancelAnimationFrame(frame)
      if (!visible || !alive) return
      before = performance.now()
      frame = requestAnimationFrame(draw)
    }
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })

    // add a push around a point (u, v are 0 to 1, v from the bottom)
    const stamp = (u, v, fx, fy) => {
      const aspect = uniforms.view.value.x / uniforms.view.value.y
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          const d = Math.hypot(((x + 0.5) / GRID - u) * aspect, (y + 0.5) / GRID - v) / MELT_SIZE
          if (d >= 1) continue
          const w = (1 - d) * (1 - d)
          const i = (y * GRID + x) * 2
          flow[i] = Math.max(-1, Math.min(1, flow[i] + fx * w))
          flow[i + 1] = Math.max(-1, Math.min(1, flow[i + 1] + fy * w))
        }
      }
      stirred = true
    }

    const locate = (e) => {
      const r = host.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      return { x, y, w: r.width, h: r.height, inside: x >= 0 && y >= 0 && x <= r.width && y <= r.height }
    }

    const showBadge = (at, show) => {
      const el = badge.current
      el.style.opacity = show ? 1 : 0
      el.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(${drag ? 0.8 : 1})`
    }

    const move = (e) => {
      const at = locate(e)
      const mouse = e.pointerType === "mouse"
      if (at.inside) {
        uniforms.mouse.value.set(at.x, at.y)
        if (last) {
          const dx = (at.x - last.x) / at.h
          const dy = (last.y - at.y) / at.h
          const steps = Math.min(8, 1 + Math.floor(Math.hypot(dx, dy) / 0.04))
          for (let i = 1; i <= steps; i++) {
            const t = i / steps
            stamp(
              (last.x + (at.x - last.x) * t) / at.w,
              1 - (last.y + (at.y - last.y) * t) / at.h,
              (dx * 7) / steps,
              (dy * 7) / steps
            )
          }
        }
        last = at
      } else {
        last = null
      }
      over = mouse && at.inside
      if (drag) {
        drag.moved += drag.y - e.clientY
        drag.y = e.clientY
      }
      if (mouse) showBadge(at, at.inside)
    }

    const down = (e) => {
      const at = locate(e)
      uniforms.mouse.value.set(at.x, at.y)
      last = at
      for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2
        stamp(at.x / at.w, 1 - at.y / at.h, Math.cos(angle) * 0.7, Math.sin(angle) * 0.5)
      }
      // touch: only melt, so swiping still scrolls the page
      if (e.pointerType !== "mouse") {
        holdUntil = performance.now() + 1400
      } else if (e.button === 0) {
        e.preventDefault()
        drag = { y: e.clientY, moved: 0 }
        showBadge(at, true)
      }
    }
    const up = () => {
      drag = null
    }
    const leave = () => {
      over = false
      drag = null
      last = null
      badge.current.style.opacity = 0
    }
    // if the browser drops WebGL, show the plain list
    const lost = () => setReady(false)

    host.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    window.addEventListener("blur", leave)
    // the page moved under a resting mouse: forget the hover
    window.addEventListener("scroll", leave, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    canvas.addEventListener("webglcontextlost", lost)

    const sizes = new ResizeObserver(paint)
    Promise.all([
      document.fonts.load('80px "Bebas Neue"'),
      document.fonts.load('80px "Pirata One"'),
    ]).finally(() => {
      if (!alive) return
      sizes.observe(host)
      watcher.observe(host)
    })

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      sizes.disconnect()
      watcher.disconnect()
      host.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      window.removeEventListener("blur", leave)
      window.removeEventListener("scroll", leave)
      document.documentElement.removeEventListener("pointerleave", leave)
      canvas.removeEventListener("webglcontextlost", lost)
      uniforms.words.value?.dispose()
      push.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      setReady(false)
    }
  }, [])

  return (
    <section
      ref={box}
      id="skills"
      aria-label="Skills"
      className={`relative h-svh min-h-[420px] w-full select-none overflow-hidden bg-[#000000] ${
        ready ? "[@media(pointer:fine)]:cursor-none" : ""
      }`}
    >
      {/* plain list: for screen readers, and visible if the effect cannot run */}
      <ul
        className={
          ready
            ? "sr-only"
            : "flex h-full flex-col flex-wrap content-center justify-center gap-x-10 gap-y-1 px-5 text-3xl uppercase text-[#fff4ee]"
        }
        style={{ fontFamily: '"Bebas Neue", sans-serif' }}
      >
        {SKILLS.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      {/* round "drag" cursor */}
      <div
        ref={badge}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 grid h-14 w-14 place-items-center rounded-full bg-[#f3c6d6]/80 text-base uppercase text-[#000000] opacity-0"
        style={{ fontFamily: '"Bebas Neue", sans-serif' }}
      >
        Drag
      </div>
    </section>
  )
}

export default Skill