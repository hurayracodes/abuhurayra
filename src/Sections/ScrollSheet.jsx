import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"

// ── Change the scroll feel here ──
const TILT_IN = 6 // degrees while a section is coming up
const TILT_OUT = -7 // degrees while a section is leaving
const SHRINK = 0.12 // 0.12 = shrinks to 88%
const CURVE = 4 // how much the sides bend inwards (%)

// Black "paper" shape with curved sides. amount: 0 = flat, 1 = fully curved
function curvedShape(amount) {
  if (amount < 0.002) return "none"
  const steps = 16
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = Math.sin(Math.PI * t) * CURVE * amount
    right.push(`${100 - x}% ${t * 100}%`)
    left.unshift(`${x}% ${t * 100}%`)
  }
  return `polygon(${[...right, ...left].join(",")})`
}

/**
 * Wrap any section in this to get the tilt + curve scroll effect.
 * enter={false} for the first section (Hero).
 * last for the final section, so it can become flat at the bottom of the page.
 */
function ScrollSheet({ children, enter = true, last = false }) {
  const ref = useRef(null) // this box never moves, so scroll is measured correctly
  const reduce = useReducedMotion()

  const { scrollYProgress: inRaw } = useScroll({ target: ref, offset: ["start end", last ? "end end" : "start 0.15"] })
  const { scrollYProgress: outRaw } = useScroll({ target: ref, offset: ["end 0.8", "end start"] })
  const spring = { stiffness: 140, damping: 30, restDelta: 0.0005 }
  const comingIn = useSpring(inRaw, spring)
  const goingOut = useSpring(outRaw, spring)

  // how far from "flat" we are: 1 → 0 while entering, 0 → 1 while leaving
  const inAmount = useTransform(comingIn, (v) => (enter ? 1 - v : 0))
  const outAmount = useTransform(goingOut, (v) => Math.max(0, v))

  const rotate = useTransform([inAmount, outAmount], ([a, b]) => a * TILT_IN + b * TILT_OUT)
  const scale = useTransform([inAmount, outAmount], ([a, b]) => 1 - Math.max(a, b) * SHRINK)
  const clipPath = useTransform([inAmount, outAmount], ([a, b]) => curvedShape(Math.min(1, Math.max(a, b))))
  // pivot on the edge that is on screen, so tall sections don't swing too far
  const originY = useTransform(outAmount, (b) => (b > 0.001 ? 1 : 0))

  return (
    <div ref={ref} className="relative">
      <motion.div
        // at least one full screen; shorter sections sit in the middle
        className="relative flex min-h-svh flex-col justify-center bg-black [&>*]:w-full"
        style={reduce ? undefined : { rotate, scale, clipPath, originX: 0.5, originY }}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default ScrollSheet