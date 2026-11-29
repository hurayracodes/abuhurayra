import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion"
import FancyText from "../ui/FancyText"

// ── Write your quote here (two short lines) ──
const QUOTE = ["“Clean code whispers,", "great craft speaks”"]

function Quote() {
  // soft light that follows the mouse
  const x = useSpring(useMotionValue(50), { stiffness: 60, damping: 18 })
  const y = useSpring(useMotionValue(35), { stiffness: 60, damping: 18 })
  const light = useMotionTemplate`radial-gradient(220px circle at ${x}% ${y}%, rgba(255,205,220,0.16), transparent 70%)`

  const onMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    x.set(((e.clientX - box.left) / box.width) * 100)
    y.set(((e.clientY - box.top) / box.height) * 100)
  }

  return (
    <section
      onPointerMove={onMove}
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-black px-6 text-center"
    >
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: light }} />

      <blockquote className="relative">
        <FancyText
          as="p"
          lines={QUOTE}
          className="text-[clamp(2.25rem,9vw,8.5rem)]"
        />
      </blockquote>
      <p className="relative mt-8 font-mono text-xs uppercase tracking-[0.35em] text-white/60">— Abu Hurayra</p>
    </section>
  )
}

export default Quote