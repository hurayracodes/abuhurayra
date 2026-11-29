import { useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import { ExternalLink, Github } from "lucide-react"
import "@fontsource/bebas-neue"
import "@fontsource/pirata-one"
import ProjectSlider from "../ui/ProjectSlider"
import { projects } from "../ui/Data"

// ── Change the words and scroll speed here ──
const LEFT_WORDS = "I Built"
const RIGHT_WORDS = "Projects"
const SCROLL_PER_PROJECT = 55 // svh of scrolling for each project

const PINK = "#f3c6d6"
const FONT = { fontFamily: '"Bebas Neue", sans-serif' }
const EDGE = 0.04 // small pause on the first and last project
const clamp = (v) => Math.min(1, Math.max(0, v))

// gothic first letter on every word
const Gothic = ({ children }) =>
  children.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span style={{ fontFamily: '"Pirata One", serif', fontSize: "1.06em" }}>{word[0]}</span>
      {word.slice(1)}
    </span>
  ))

export default function Projects() {
  const section = useRef(null)
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const last = Math.max(1, projects.length - 1)

  // scroll through the section: 0 → 1
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] })
  const progress = useTransform(scrollYProgress, (v) => clamp((v - EDGE) / (1 - EDGE * 2)))
  useMotionValueEvent(progress, "change", (v) => setActive(Math.round(v * (projects.length - 1))))

  // the big words slide in from the sides
  const { scrollYProgress: arrive } = useScroll({ target: section, offset: ["start end", "start start"] })
  const leftX = useTransform(arrive, [0.2, 1], ["-100%", "0%"])
  const rightX = useTransform(arrive, [0.2, 1], ["100%", "0%"])

  // how many pixels the page scrolls from first to last project
  const range = () => section.current.offsetHeight - section.current.firstElementChild.offsetHeight

  const goTo = (i) => {
    let top = 0
    for (let el = section.current; el; el = el.offsetParent) top += el.offsetTop
    const v = EDGE + (clamp(i / last) * (1 - EDGE * 2))
    window.scrollTo({ top: top + range() * v, behavior: reduce ? "instant" : "smooth" })
  }

  const drag = (cards) =>
    window.scrollBy({ top: (cards / last) * range() * (1 - EDGE * 2), behavior: "instant" })

  const project = projects[active] ?? projects[0]
  if (!project) return null
  const live = project.live || project.demo || project.link
  const open = (i) => {
    if (i !== active) return goTo(i) // side card: bring it to the middle
    const url = live || project.github
    if (url) window.open(url, "_blank", "noopener,noreferrer")
  }

  const linkClass =
    "flex items-center gap-2 border-b border-white/40 pb-0.5 transition hover:border-[#f3c6d6] hover:text-[#f3c6d6]"

  return (
    <section
      id="projects"
      ref={section}
      className="relative bg-black text-white"
      style={{ height: `${100 + (projects.length - 1) * SCROLL_PER_PROJECT}svh` }}
    >
      {/* stays on screen while you scroll through the projects */}
      <div className="sticky top-0 flex h-svh min-h-[440px] flex-col overflow-clip pb-28 pt-3 lg:pb-2">
        <h2 className="sr-only">A small selection of my recent projects</h2>

        <ProjectSlider
          projects={projects}
          progress={progress}
          active={active}
          onSelect={open}
          onDrag={drag}
        />

        {/* ── Details of the middle project (compact, so the picture stays big) ── */}
        {/* on short screens only the title row is shown */}
        <div className="relative mx-auto mt-2 h-[134px] w-full max-w-3xl sm:h-[104px] shrink-0 px-4 text-center [@media(max-height:700px)]:h-[64px] sm:[@media(max-height:700px)]:h-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm">
                <span className="font-mono text-xs text-white/45">
                  {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                </span>
                <h3
                  className="order-first w-full truncate text-3xl uppercase leading-none sm:order-none sm:w-auto sm:max-w-[60%]"
                  style={{ ...FONT, color: PINK }}
                >
                  <Gothic>{project.title}</Gothic>
                </h3>
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Github className="h-4 w-4" /> GitHub
                  </a>
                )}
                {live && (
                  <a href={live} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <ExternalLink className="h-4 w-4" /> Live
                  </a>
                )}
              </div>
              <div className="[@media(max-height:700px)]:hidden">
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/65 sm:line-clamp-1 sm:text-sm">
                  {project.description}
                </p>
                <p className="mt-1 truncate font-mono text-xs text-white/45">
                  {[project.duration, ...(project.tech ?? []).map((t) => `#${t.toLowerCase().replace(/\s/g, "")}`)]
                    .filter(Boolean)
                    .join("  ")}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Big words ── */}
        <p
          aria-hidden="true"
          className="mt-1 flex w-full shrink-0 items-end justify-between px-4 uppercase leading-none text-[clamp(3rem,min(9vw,16svh),9rem)]"
          style={{ ...FONT, color: PINK }}
        >
          <motion.span style={reduce ? undefined : { x: leftX }}>
            <Gothic>{LEFT_WORDS}</Gothic>
          </motion.span>
          <motion.span style={reduce ? undefined : { x: rightX }}>
            <Gothic>{RIGHT_WORDS}</Gothic>
          </motion.span>
        </p>
      </div>
    </section>
  )
}