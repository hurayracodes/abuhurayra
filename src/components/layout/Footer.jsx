import { MotionConfig, motion } from "framer-motion"
import { Instagram, Linkedin } from "lucide-react"
import "@fontsource/bebas-neue" // same fonts as the top navigation
import "@fontsource/pirata-one"

// ── Edit your content here ──
const LEFT_TITLE = "Alright Bro..."
const RIGHT_TITLE = "Thats It"
const EMAIL = "abuhurara.dev@gmail.com"
const LINKEDIN = "https://www.linkedin.com/in/hurayracodes/"
const INSTAGRAM = "https://www.instagram.com/hurayracodes/"

const FONT = { fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400 }

// gothic first letter on every word
const Gothic = ({ children }) =>
  children.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="inline-block whitespace-nowrap">
        <span style={{ fontFamily: '"Pirata One", serif', fontSize: "1.07em" }}>{word[0]}</span>
        {word.slice(1)}
      </span>
    </span>
  ))

// the big words slide up when the footer comes on screen
function BigWords({ children, delay = 0 }) {
  return (
    <motion.p
      className="overflow-hidden pt-[0.08em] text-[14vw] uppercase leading-[0.92] text-[#f3c6d6] sm:text-[clamp(3.5rem,8vw,8rem)]"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
      >
        <Gothic>{children}</Gothic>
      </motion.span>
    </motion.p>
  )
}

const iconLink =
  "rounded-md p-2 text-[#ffffff] transition hover:-translate-y-1 hover:text-[#f3c6d6] focus-visible:outline-2 focus-visible:outline-[#f3c6d6]"

function Footer() {
  return (
    <MotionConfig reducedMotion="user">
      <footer
        className="relative flex min-h-[clamp(320px,65svh,620px)] w-full flex-col justify-end overflow-hidden bg-[#000000] px-4 pb-6 pt-24 text-[#ffffff] lg:px-6"
        style={FONT}
      >
        {/* soft pink smoke in the background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 45% 35% at 18% 48%, rgba(243,198,214,0.13), transparent 70%), radial-gradient(ellipse 40% 45% at 48% 28%, rgba(243,198,214,0.1), transparent 70%)",
          }}
        />

        <div className="relative flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          {/* ── Left: LinkedIn + email ── */}
          <div>
            <BigWords>{LEFT_TITLE}</BigWords>
            <div className="mt-2 flex items-center gap-2">
              <a
                href={LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className={`-ml-2 ${iconLink}`}
              >
                <Linkedin className="h-7 w-7" />
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className="break-all py-2 text-xl uppercase tracking-wide transition hover:text-[#f3c6d6] focus-visible:outline-2 focus-visible:outline-[#f3c6d6]"
              >
                {EMAIL}
              </a>
            </div>
          </div>

          {/* ── Right: Instagram ── */}
          <div className="flex flex-col items-end">
            <BigWords delay={0.15}>{RIGHT_TITLE}</BigWords>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram: hurayracodes"
              className={`-mr-2 mt-2 flex items-center gap-2 ${iconLink}`}
            >
              <span className="text-xl uppercase tracking-wide">hurayracodes</span>
              <Instagram className="h-7 w-7" />
            </a>
          </div>
        </div>
      </footer>
    </MotionConfig>
  )
}

export default Footer