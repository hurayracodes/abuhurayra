import { MotionConfig, motion } from "framer-motion"
import { Link } from "react-router-dom"
import { Briefcase, Github, GraduationCap, Linkedin, Mail, MapPin, User } from "lucide-react"
import "@fontsource/bebas-neue"
import "@fontsource/pirata-one"

// ── Edit your details here ──
const PHOTO = "/hurayracodes.png"
const SOCIALS = [
  { label: "GitHub", href: "https://github.com/hurayracodes", Icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hurayracodes/", Icon: Linkedin },
  { label: "Email", href: "mailto:abuhurara.dev@gmail.com", Icon: Mail },
]
const DETAILS = [
  { title: "Work", text: "Heapware Software Tec. Lahore", Icon: Briefcase },
  { title: "Education", text: "Intermediate Computer Science", Icon: GraduationCap },
  { title: "Location", text: "Ccw, Punjab, Pakistan", Icon: MapPin },
  { title: "Status", text: "Open to opportunities", Icon: User },
]

// Colours are written as hex so your light/dark theme cannot change them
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

const Mark = ({ children }) => <strong className="font-semibold text-[#f6c9a8]">{children}</strong>

const ease = [0.22, 1, 0.36, 1]

function About() {
  return (
    <MotionConfig reducedMotion="user">
      <div id="about" className="dark overflow-x-clip bg-[#000000] font-sans text-[#fff4ee]">
        {/* ── Introduction ── */}
        <section className="mx-auto grid w-full max-w-7xl gap-x-16 px-5 pb-24 pt-28 lg:min-h-svh lg:grid-cols-[1.15fr_0.85fr] lg:grid-rows-[auto_1fr] lg:px-12 lg:pb-32">
          <h1
            className="text-[clamp(3.75rem,9vw,8.25rem)] uppercase leading-[0.9] text-[#f3c6d6]"
            style={FONT}
          >
            {["Let me", "introduce myself"].map((line, i) => (
              <span key={line} className="block overflow-hidden pt-[0.04em]">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.1 + i * 0.12 }}
                >
                  <Gothic>{line}</Gothic>{" "}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Photo inside a sunrise arch */}
          <div className="mt-10 flex flex-col items-center lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-2 lg:self-start">
            <div className="relative w-[min(78vw,340px)] lg:w-[clamp(240px,calc((100svh-260px)*0.8),420px)] lg:max-w-full">
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 rounded-t-full bg-linear-to-b from-[#f3c6d6] via-[#f6a97c] to-[#7a2e1d]"
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: 16, y: -16, opacity: 1 }}
                transition={{ duration: 1.1, ease, delay: 0.35 }}
              />
              <div className="group relative aspect-[4/5] overflow-hidden rounded-t-full bg-[#1a100c]">
                <img
                  src={PHOTO}
                  alt="Abu Hurayra"
                  className="h-full w-full object-cover transition duration-700 [@media(hover:hover)]:grayscale [@media(hover:hover)]:group-hover:scale-105 [@media(hover:hover)]:group-hover:grayscale-0"
                />
              </div>
            </div>
            <p className="mt-3 hidden text-sm text-[#fff4ee]/60 [@media(hover:hover)]:block">
              Hover on the image to 💡 it up.
            </p>

            <div className="mt-6 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#f3c6d6]/35 p-3.5 text-[#f3c6d6] transition hover:-translate-y-1 hover:bg-[#f3c6d6] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6c9a8]"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Story */}
          <div className="mt-12 max-w-[62ch] space-y-5 text-base leading-relaxed text-[#fff4ee]/72 lg:mt-10">
            <p className="text-2xl leading-snug text-[#fff4ee] sm:text-3xl">
              👋 Welcome to my World, Nice to see you here.
            </p>
            <p>
              I fell in love with programming, my journey as a JavaScript Developer started with Simple Ideas
              and now I am building complex web applications. I am fluent in classics like Javascript and a deep
              expertise in <Mark>full-stack development</Mark>.
            </p>
            <p>
              I specialize in transforming innovative ideas into reality. My skills spread from dynamic
              frontend interfaces using <Mark>React, Next.js, React Native</Mark> to robust backend solutions
              with <Mark>Node.js, Express & MongoDB</Mark>, with over 2+ years of experience in creating modern,
              responsive web solutions.
            </p>
            <p>
              I'm committed to learning new things and working with others all the time, and I make sure that
              every project I work on is not only efficient and scalable, but also innovative.
            </p>
            <p>
              Currently freelancing on Fiverr, I bring the same dedication to every client project — whether
              it's a landing page, a full-stack app, or anything in between.
            </p>
            <p>
              Based in Lahore, Pakistan — always open to remote collaborations, new challenges, and exciting
              opportunities around the globe.
            </p>
          </div>
        </section>

        {/* ── Details, on the peach colour of the home page ── */}
        <section className="rounded-t-[2.5rem] bg-[#f6c9a8] px-5 py-20 text-[#1d100a] lg:rounded-t-[4rem] lg:px-12 lg:py-28">
          <div className="mx-auto w-full max-w-7xl">
            <dl className="grid gap-x-16 sm:grid-cols-2">
              {DETAILS.map(({ title, text, Icon }) => (
                <div key={title} className="flex items-start gap-5 border-t-2 border-[#1d100a]/20 py-7">
                  <Icon aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
                  <div>
                    <dt className="text-sm text-[#1d100a]/70">{title}</dt>
                    <dd className="m-0 text-3xl uppercase leading-tight sm:text-4xl" style={FONT}>
                      {text}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-16 flex flex-col items-start gap-8 lg:mt-24 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="text-[clamp(3.25rem,7.5vw,7rem)] uppercase leading-[0.9]" style={FONT}>
                <span className="block">
                  <Gothic>Let’s build something</Gothic>{" "}
                </span>
                <span className="block">
                  <Gothic>great together</Gothic>
                </span>
              </h2>
              <Link
                to="/contact"
                className="shrink-0 rounded-full bg-[#000000] px-9 py-4 text-lg font-semibold text-[#f3c6d6] transition hover:-translate-y-1 hover:bg-[#2a160e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d100a]"
              >
                Contact me
              </Link>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  )
}

export default About