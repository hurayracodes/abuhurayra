import { memo, useEffect, useState } from "react"
import { motion } from "framer-motion"
import "@fontsource-variable/archivo/wdth.css" // wide font for the big name
import MeadowScene from "./MeadowScene"

// ── Edit your content here ──
const KEYWORDS = ["UI/UX Design", "Backend Logic", "Bug Fixing"]

// value sets the sun: 0 = bright morning, higher = later (1.65 = evening)
const TIMES = [
  { label: "Morning", value: 0 },
  { label: "Evening", value: 1.65 },
]

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.15 },
  }),
}

const reveal = (i) => ({ custom: i, variants: fadeInUp, initial: "hidden", animate: "visible" })

// ── 3D background (memo: re-renders only when Morning/Evening changes) ──
const Background = memo(function Background({ time }) {
  return (
    <MeadowScene
      season="autumn"
      vehicle={{ type: "car", x: -1.6, z: -9.5, turn: 0 }}
      day={{ start: time, scroll: "off" }}
      interaction={{ zoom: false }}
      sky={{ warmth: 60, sunGlow: 55 }} // evening colours
      advanced={{ camHeight: 1.7 }}
      style={{ position: "absolute", inset: 0, aspectRatio: "auto" }}
    />
  )
})

// ── Decrypt effect for one word ──
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*<>/"

function DecryptWord({ text, active }) {
  const [shown, setShown] = useState(text)

  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text)
      return
    }
    let step = 0
    const id = setInterval(() => {
      step += 0.5 // reveals one letter every 2 ticks, left to right
      setShown(
        [...text]
          .map((c, i) => (c === " " || i < step ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
          .join("")
      )
      if (step >= text.length) clearInterval(id)
    }, 35)
    return () => clearInterval(id)
  }, [text, active])

  return (
    <>
      <span className="sr-only">{text}</span>
      {/* invisible copy keeps the width fixed while letters scramble */}
      <span aria-hidden="true" className="relative inline-block whitespace-nowrap">
        <span className="invisible">{text}</span>
        <span className="absolute left-0 top-0">{shown}</span>
      </span>
    </>
  )
}

function Keywords() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setActive((i) => (i + 1) % KEYWORDS.length), 2500)
    return () => clearInterval(id)
  }, [])

  return (
    <ul className="font-mono text-lg sm:text-2xl leading-relaxed tracking-tight">
      {KEYWORDS.map((word, i) => (
        <li
          key={word}
          className={`transition-opacity duration-300 ${i === active ? "opacity-100" : "opacity-55"}`}
        >
          {i === active && (
            <span aria-hidden="true" className="mr-2 text-cyan-300">
              0{i + 1}/
            </span>
          )}
          <DecryptWord text={word} active={i === active} />
        </li>
      ))}
    </ul>
  )
}

function HeroMeadow() {
  const [time, setTime] = useState(TIMES[0].value)

  return (
    <section className="relative h-svh min-h-[640px] lg:min-h-[480px] w-full overflow-hidden text-white">
      <Background time={time} />

      {/* Soft shade so the text stays readable on a bright sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 110% 60% at 0% 20%, rgba(5,8,16,0.65), transparent 70%), linear-gradient(to top, rgba(5,6,8,0.4), transparent 32%)",
        }}
      />

      {/* pointer-events-none: mouse passes through to the grass */}
      <div className="pointer-events-none relative z-10 h-full [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
        {/* ── Morning / Evening ── */}
        <div
          role="group"
          aria-label="Time of day"
          className="pointer-events-auto absolute right-5 top-5 flex gap-1 rounded-full border border-white/20 bg-black/35 p-1 backdrop-blur-md lg:right-8 lg:top-6"
        >
          {TIMES.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setTime(t.value)}
              aria-pressed={time === t.value}
              className={`cursor-pointer rounded-full px-4 py-1.5 font-mono text-xs tracking-wide transition ${
                time === t.value ? "bg-white text-black [text-shadow:none]" : "text-white/80 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Top left: description + buttons ── */}
        <motion.div {...reveal(1)} className="absolute left-5 top-20 max-w-[420px] pr-5 lg:left-8 lg:top-6">
          <p className="text-base font-medium leading-snug tracking-tight sm:text-xl">
            A passionate Full Stack Developer who turns complex problems into simple, elegant solutions.{" "}
            <span className="text-white/65">I build web applications that users actually love to use.</span>
          </p>

          <div className="mt-6 flex gap-8 text-base font-semibold sm:text-lg">
            <a
              href="/Abuhurara.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto border-b border-white pb-2 transition hover:border-cyan-300 hover:text-cyan-300"
            >
              View Resume
            </a>
            <a
              href="#projects"
              className="pointer-events-auto border-b border-white/40 pb-2 transition hover:border-cyan-300 hover:text-cyan-300"
            >
              See My Work
            </a>
          </div>
        </motion.div>

        {/* ── Bottom: keywords + big name ── */}
        <div className="absolute inset-x-5 bottom-5 flex flex-col gap-5 lg:inset-x-8 lg:flex-row lg:items-end lg:justify-between">
          <motion.div {...reveal(2)} className="flex flex-col gap-6 lg:gap-10">
            <Keywords />
            <p className="hidden font-mono text-sm tracking-wide text-white/80 lg:block">
              © {new Date().getFullYear()} — Full Stack Developer
            </p>
          </motion.div>

          <motion.h1 {...reveal(3)} className="w-full lg:w-[min(56vw,105svh)]">
            <span className="sr-only">Abu Hurayra, Full Stack Developer</span>
            <svg aria-hidden="true" viewBox="0 0 1000 280" className="block h-auto w-full overflow-visible">
              <defs>
                <linearGradient id="nameFill" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="45%" stopColor="#e4f7fb" stopOpacity="0.86" />
                  <stop offset="70%" stopColor="#ffe3d6" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              <g
                fill="url(#nameFill)"
                fontSize="180"
                style={{ fontFamily: '"Archivo Variable", sans-serif', fontWeight: 900, fontVariationSettings: '"wdth" 125', textShadow: "none" }}
              >
                <text x="0" y="132" textLength="480" lengthAdjust="spacingAndGlyphs">
                  ABU
                </text>
                <text x="0" y="276" textLength="1000" lengthAdjust="spacingAndGlyphs">
                  HURAYRA
                </text>
              </g>
            </svg>
          </motion.h1>
        </div>
      </div>
    </section>
  )
}

export default HeroMeadow