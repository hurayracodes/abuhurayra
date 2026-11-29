import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"

// ── Timing ──
const FULL_AT = "start 0.45" // section is full width when its top is 45% down the screen
const HOLD = 60 // one-screen sections stay stuck full screen for this much scroll (svh)
const TALL_LEAVE = 0.3 // tall sections start leaving a little later (0 to 0.9)

/**
 * Effects. "in" = how it looks before arriving, "out" = how it looks after leaving.
 * rz = swing, rx = 3D flip, scale = size, sides = curved sides (%), dome = round top (vh)
 */
const EFFECTS = {
  left: {
    in: { rz: -9, rx: 0, scale: 1, sides: 6, dome: 0 },
    out: { rz: 9, rx: 25, scale: 0.8, sides: 7, dome: 0 },
  },
  right: {
    in: { rz: 9, rx: 0, scale: 1, sides: 6, dome: 0 },
    out: { rz: -9, rx: 25, scale: 0.8, sides: 7, dome: 0 },
  },
  flip: {
    in: { rz: 0, rx: -40, scale: 1, sides: 0, dome: 0 },
    out: { rz: -3, rx: 48, scale: 0.82, sides: 5, dome: 0 },
  },
  dome: {
    in: { rz: 0, rx: 0, scale: 1, sides: 0, dome: 28 },
    out: { rz: 6, rx: 15, scale: 0.72, sides: 9, dome: 0 },
  },
}

// Builds the black "paper" outline. Returns "none" when flat.
function paperShape(sides, dome) {
  if (sides < 0.02 && dome < 0.05) return "none"
  const steps = 20
  const points = []
  // top edge (round dome)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    points.push(`${t * 100}% ${(1 - Math.sin(Math.PI * t)) * dome}vh`)
  }
  // right side, going down
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const y = `calc(${t * 100}% + ${(1 - t) * dome}vh)`
    points.push(`${100 - Math.sin(Math.PI * t) * sides}% ${y}`)
  }
  // left side, going up
  for (let i = steps; i >= 1; i--) {
    const t = i / steps
    const y = `calc(${t * 100}% + ${(1 - t) * dome}vh)`
    points.push(`${Math.sin(Math.PI * t) * sides}% ${y}`)
  }
  return `polygon(${points.join(",")})`
}

/**
 * <ScrollSheet effect="left | right | flip | dome">
 * enter={false} for the first section (Hero).
 * last for the final section (it is not held, so there is no extra space at the end).
 */
function ScrollSheet({ children, effect = "left", enter = true, last = false }) {
  const ref = useRef(null) // this box never moves, so scroll is measured correctly
  const reduce = useReducedMotion()
  const fx = EFFECTS[effect] ?? EFFECTS.left
  const sheet = useRef(null)
  const [fits, setFits] = useState(false) // is the section one screen or less?

  useEffect(() => {
    const el = sheet.current
    const check = () => setFits(el.offsetHeight <= window.innerHeight + 2)
    const ro = new ResizeObserver(check)
    ro.observe(el)
    window.addEventListener("resize", check)
    check()
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", check)
    }
  }, [])

  const hold = fits && enter && !last && !reduce

  const { scrollYProgress: inRaw } = useScroll({
    target: ref,
    offset: ["start end", FULL_AT],
  })
  const { scrollYProgress: outRaw } = useScroll({ target: ref, offset: ["end end", "end start"] })

  // quick spring: smooth, but without a late "catch up"
  const spring = { stiffness: 380, damping: 42, mass: 0.4, restDelta: 0.0005 }
  const comingIn = useSpring(inRaw, spring)
  const goingOut = useSpring(outRaw, spring)

  // 1 → 0 while arriving (fast at first), 0 → 1 while leaving
  const a = useTransform(comingIn, (v) => (enter ? Math.pow(Math.max(0, 1 - v), 1.6) : 0))
  // held sections leave as soon as they are released, tall ones a bit later
  const delay = hold ? 0 : TALL_LEAVE
  const b = useTransform(() => Math.min(1, Math.max(0, (goingOut.get() - delay) / (1 - delay))))

  // mix the "arriving" and "leaving" values
  const mix = (key, rest = 0) =>
    function ([i, o]) {
      return rest + (fx.in[key] - rest) * i + (fx.out[key] - rest) * o
    }

  const rotate = useTransform([a, b], mix("rz"))
  const rotateX = useTransform([a, b], mix("rx"))
  const scale = useTransform([a, b], mix("scale", 1))
  const clipPath = useTransform([a, b], (v) => paperShape(mix("sides")(v), mix("dome")(v)))
  // 0 when flat, so popups with position: fixed keep working
  const transformPerspective = useTransform([a, b], ([i, o]) => (i > 0.001 || o > 0.001 ? 1400 : 0))
  // pivot on the edge that is on screen
  const originY = useTransform(b, (o) => (o > 0.001 ? 1 : 0))
  const shade = useTransform(b, [0, 1], [0, 0.75])

  const motionStyle = { rotate, rotateX, scale, clipPath, transformPerspective, originX: 0.5, originY }

  return (
    <div ref={ref} className="relative" style={hold ? { height: `${100 + HOLD}svh` } : undefined}>
      <div className={hold ? "sticky top-0" : undefined}>
        {/* at least one full screen; shorter sections sit in the middle */}
        <motion.div
          ref={sheet}
          className="relative flex min-h-svh flex-col justify-center bg-black [&>*]:w-full"
          style={reduce ? undefined : motionStyle}
        >
          {children}
          {/* gets darker as it goes away */}
          {!reduce && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-50 bg-black"
              style={{ opacity: shade }}
            />
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default ScrollSheet