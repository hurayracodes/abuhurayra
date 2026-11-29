// Based on "Smooth Scroll Slider" by Originkit, converted to JavaScript.
// Change: the page scroll moves the rail, so the wheel never gets stuck here.
import { useEffect, useRef, useState } from "react"
import { useMotionValueEvent, useReducedMotion } from "framer-motion"

// ── Change the slider look here ──
const MAX_SCALE = 1.06 // size of the cards coming from the right
const MIN_SCALE = 0.35 // size of the cards that went to the left
const DIM = 0.6 // how dark the left cards get (0 to 1)
const GAP = 40 // space between cards (px), smaller on phones
const SHAPE = 1.65 // card width / height
const SMOOTH = 0.1 // smaller = longer glide

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export const imageOf = (project) =>
  (Array.isArray(project.images) ? project.images[0] : project.images) || project.image || "/placeholder.jpg"

/**
 * progress: motion value 0 → 1 (first card → last card)
 * onSelect(i): a card was clicked
 * onDrag(cards): the user dragged sideways, measured in cards
 */
function ProjectSlider({ projects, progress, active, onSelect, onDrag }) {
  const rail = useRef(null)
  const nodes = useRef([])
  const [box, setBox] = useState({ w: 0, h: 0 })
  const current = useRef(null)
  const raf = useRef(0)
  const dragged = useRef(false)
  const reduce = useReducedMotion()

  // card size follows the free space
  const phone = box.w < 640
  const width = Math.round(Math.min((box.h / MAX_SCALE) * SHAPE, box.w * (phone ? 0.84 : 0.64)))
  const height = Math.round(width / SHAPE)
  const step = width + (phone ? 12 : GAP)

  // place and scale every card
  const place = () => {
    const offset = current.current
    const pad = (box.w - width) / 2
    nodes.current.forEach((node, i) => {
      if (!node) return
      const x = i * step - offset + pad
      const distance = x + width / 2 - box.w / 2
      const scale = clamp(1 + distance / box.w, MIN_SCALE, MAX_SCALE)
      const push = distance > 0 ? (scale - 1) * width * 0.75 : 0
      node.style.transform = `translate3d(${x + push}px, -50%, 0) scale(${scale})`
      node.style.filter = scale < 1 ? `brightness(${1 - ((1 - scale) / (1 - MIN_SCALE)) * DIM})` : "none"
    })
  }

  // glide towards the scroll position, then stop
  const glide = () => {
    if (raf.current || !box.w) return
    let before = performance.now()
    const tick = (now) => {
      const delta = Math.min((now - before) / 1000, 0.1)
      before = now
      const target = progress.get() * (projects.length - 1) * step
      const k = reduce ? 1 : 1 - Math.pow(1 - SMOOTH, delta * 60)
      current.current += (target - current.current) * k
      const done = Math.abs(target - current.current) < 0.4
      if (done) current.current = target
      place()
      raf.current = done ? 0 : requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  useMotionValueEvent(progress, "change", glide)

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) =>
      setBox({ w: entry.contentRect.width, h: entry.contentRect.height })
    )
    ro.observe(rail.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!box.w) return
    current.current = progress.get() * (projects.length - 1) * step
    place()
    return () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [box.w, box.h, projects.length])

  // sideways drag and trackpad swipe
  const callbacks = useRef({})
  callbacks.current = { onDrag, step }
  useEffect(() => {
    const node = rail.current
    let pointer = null
    let startX = 0
    let lastX = 0
    const down = (e) => {
      pointer = e.pointerId
      startX = lastX = e.clientX
      dragged.current = false
    }
    const move = (e) => {
      if (pointer !== e.pointerId) return
      if (!dragged.current && Math.abs(e.clientX - startX) < 8) return
      if (!dragged.current) node.setPointerCapture(pointer)
      dragged.current = true
      callbacks.current.onDrag(((lastX - e.clientX) * 1.4) / callbacks.current.step)
      lastX = e.clientX
    }
    const up = () => (pointer = null)
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return // normal scroll: leave it to the page
      e.preventDefault()
      callbacks.current.onDrag(e.deltaX / callbacks.current.step)
    }
    node.addEventListener("pointerdown", down)
    node.addEventListener("pointermove", move)
    node.addEventListener("pointerup", up)
    node.addEventListener("pointercancel", up)
    node.addEventListener("wheel", wheel, { passive: false })
    return () => {
      node.removeEventListener("pointerdown", down)
      node.removeEventListener("pointermove", move)
      node.removeEventListener("pointerup", up)
      node.removeEventListener("pointercancel", up)
      node.removeEventListener("wheel", wheel)
    }
  }, [])

  return (
    <div
      ref={rail}
      className="relative w-full flex-1 cursor-grab touch-pan-y select-none overflow-clip active:cursor-grabbing"
      style={{ opacity: box.w ? 1 : 0, transition: "opacity 0.35s" }}
    >
      {projects.map((project, i) => (
        <button
          key={project.id ?? i}
          type="button"
          ref={(el) => (nodes.current[i] = el)}
          onClick={() => !dragged.current && onSelect(i)}
          aria-label={project.title}
          aria-current={i === active}
          className="absolute left-0 top-1/2 cursor-pointer overflow-hidden bg-neutral-900"
          style={{ width, height }}
        >
          <img
            src={imageOf(project)}
            alt=""
            draggable={false}
            loading="lazy"
            className="block h-full w-full object-cover"
          />
        </button>
      ))}
    </div>
  )
}

export default ProjectSlider