import { useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import "@fontsource/bebas-neue"
import "@fontsource/pirata-one"

// ── Add more photos here (put the files in the public folder) ──
const PHOTOS = ["/hurayracodes.png"]

// right side caption, changes on every click
const TAGS = ["2+ years of code", "Full stack mode", "100% focus", "Bugs: 0 (almost)"]

const PINK = "#f3c6d6"

// word with a gothic first letter
function Word({ children }) {
  return (
    <>
      <span style={{ fontFamily: '"Pirata One", serif', fontSize: "1.06em" }}>{children[0]}</span>
      {children.slice(1)}
    </>
  )
}

function Intro() {
  const ref = useRef(null)
  const [clicks, setClicks] = useState(0)
  const reduce = useReducedMotion()

  // the two words slide in from the sides while you scroll
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] })
  const leftX = useTransform(scrollYProgress, [0.2, 1], ["-100%", "0%"])
  const rightX = useTransform(scrollYProgress, [0.2, 1], ["100%", "0%"])

  const photo = PHOTOS[clicks % PHOTOS.length]
  const tag = TAGS[clicks % TAGS.length]

  return (
    <section
      ref={ref}
      className="relative flex h-svh min-h-[520px] flex-col items-center justify-between overflow-hidden bg-black px-4 pb-4 pt-12 lg:pb-6"
    >
      {/* soft smoke on the left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-1/4 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
        style={{ background: `radial-gradient(circle, ${PINK}, transparent 65%)` }}
      />

      {/* ── Photo ── */}
      <div className="relative flex flex-1 items-center justify-center">
        <motion.button
          type="button"
          onClick={() => setClicks((c) => c + 1)}
          whileHover={reduce ? undefined : { scale: 1.03, rotate: -1.5 }}
          whileTap={reduce ? undefined : { scale: 0.96, rotate: 2 }}
          className="block w-[min(78vw,56svh)] cursor-pointer text-left"
          aria-label="Change the photo caption"
        >
          <span
            className="relative block aspect-square overflow-hidden bg-neutral-900"
            style={{ boxShadow: "-3px 0 12px rgba(70,130,255,0.35), 3px 0 14px rgba(255,110,40,0.4)" }}
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={clicks}
                src={photo}
                alt="Abu Hurayra"
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.15, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              />
            </AnimatePresence>
          </span>

          <span
            className="mt-3 flex justify-between gap-4 text-base uppercase tracking-wide sm:text-lg"
            style={{ color: PINK, fontFamily: '"Bebas Neue", sans-serif' }}
          >
            <span>
              <Word>Click</Word> <Word>me</Word>
            </span>
            <span aria-live="polite">{tag}</span>
          </span>
        </motion.button>
      </div>

      {/* ── Big words ── */}
      <h2
        className="flex w-full items-end justify-between uppercase leading-none text-[clamp(3.5rem,10vw,9rem)]"
        style={{ color: PINK, fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400 }}
      >
        <motion.span style={reduce ? undefined : { x: leftX }}>
          <Word>I’m</Word>
        </motion.span>{" "}
        <motion.span style={reduce ? undefined : { x: rightX }}>
          <Word>Hurayra</Word>
        </motion.span>
      </h2>
    </section>
  )
}

export default Intro