import { useEffect, useRef, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import "@fontsource/bebas-neue"
import "@fontsource/pirata-one"

// ── Edit your details here ──
const TOP_NAME = "Abu Hurayra" // big name in the top bar
const MENU_NAME = "Hurayra" // name inside the menu
const PHOTO = "/hurayracodes.png" // picture on top of the menu
const EMAIL = "abuhurara.dev@gmail.com"
const LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
]
const SOCIALS = [
  { label: "linkedin", href: "https://www.linkedin.com/in/hurayracodes/" },
  { label: "youtube", href: "https://www.youtube.com/@jsbytelogic" },
  { label: "github", href: "https://github.com/hurayracodes" },
  { label: "instagram", href: "https://www.instagram.com/hurayracodes/" },
]

const PINK = "#f3c6d6"
const FONT = { fontFamily: '"Bebas Neue", sans-serif' }

// gothic first letter on every word
const Gothic = ({ children }) =>
  children.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span style={{ fontFamily: '"Pirata One", serif', fontSize: "1.06em" }}>{word[0]}</span>
      {word.slice(1)}
    </span>
  ))

function TopNav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const [scroll, setScroll] = useState(0)
  const [onHero, setOnHero] = useState(pathname === "/")
  const panel = useRef(null)
  const button = useRef(null)

  useEffect(() => {
    setOpen(false) // close the menu when the page changes

    const update = () => {
      // the top bar is hidden until the Home hero has scrolled away
      const hero = document.querySelector("[data-hero]")
      const heroEnd = (hero?.offsetHeight ?? window.innerHeight) - 80
      setScroll(window.scrollY)
      setOnHero(pathname === "/" && window.scrollY < heroEnd)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [pathname])

  // big name only at the top of the About page, small pill everywhere else
  const big = pathname === "/about" && scroll < 60

  // while the menu is open: no page scroll, Esc closes, Tab stays inside
  useEffect(() => {
    if (!open) return
    const opener = button.current
    const old = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    panel.current?.querySelector("button")?.focus({ preventScroll: true })

    const onKey = (e) => {
      if (e.key === "Escape") return setOpen(false)
      if (e.key !== "Tab" || !panel.current) return
      const items = panel.current.querySelectorAll("a, button")
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.documentElement.style.overflow = old
      opener?.focus({ preventScroll: true })
    }
  }, [open])

  const glass = "bg-black/70 shadow-lg backdrop-blur-md"

  return (
    <>
      {/* ── Top bar: fixed, so it stays while you scroll (not shown on the hero) ── */}
      <AnimatePresence>
        {!onHero && (
          <motion.header
            key="bar"
            className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.25 }}
          >
            <Link
              to="/"
              className={`pointer-events-auto absolute left-3 top-3 whitespace-nowrap rounded-full px-3 py-1 uppercase leading-none transition-all duration-300 lg:left-6 ${
                big ? "text-[clamp(2rem,3.5vw,3.25rem)]" : `text-2xl ${glass}`
              }`}
              style={{ ...FONT, color: PINK }}
            >
              <Gothic>{TOP_NAME}</Gothic>
            </Link>

            <button
              ref={button}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className={`group pointer-events-auto absolute right-3 top-3 flex h-12 w-12 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-full text-white lg:right-6 ${glass}`}
            >
              <span className="h-0.5 w-7 bg-current transition-all group-hover:w-5" />
              <span className="h-0.5 w-7 bg-current transition-all group-hover:w-8" />
            </button>
          </motion.header>
        )}
      </AnimatePresence>

      {/* ── Menu card ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-[60]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* click outside to close */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />

            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="absolute right-3 top-3 flex max-h-[calc(100svh-24px)] w-[min(384px,calc(100vw-24px))] flex-col overflow-y-auto overflow-x-hidden rounded-3xl bg-[#070707] text-white shadow-2xl"
              initial={{ scale: 0.6, rotate: 6, y: -30 }}
              animate={{ scale: 1, rotate: 0, y: 0 }}
              exit={{ scale: 0.7, rotate: 4, y: -20, transition: { duration: 0.22, ease: "easeIn" } }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              style={{ originX: 1, originY: 0 }}
            >
              {/* picture with colour split and line pattern */}
              <div className="relative h-[clamp(0px,calc(100svh-390px),240px)] shrink-0 overflow-hidden">
                <img src={PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover object-top contrast-125" />
                <img
                  src={PHOTO}
                  alt=""
                  className="absolute inset-0 h-full w-full translate-x-1.5 object-cover object-top opacity-50 mix-blend-screen [filter:sepia(1)_saturate(6)_hue-rotate(150deg)]"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "repeating-linear-gradient(55deg, transparent 0 2px, rgba(0,0,0,0.6) 2px 4px)",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-transparent" />
              </div>

              <div className="flex items-center justify-between px-5 pt-4">
                <span className="text-2xl uppercase leading-none text-white/60" style={FONT}>
                  <Gothic>{MENU_NAME}</Gothic>
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="cursor-pointer text-xs font-semibold uppercase tracking-[0.2em] text-white/50 transition hover:text-white"
                >
                  Menu ✕
                </button>
              </div>

              <nav className="flex flex-col items-start gap-1 px-5 py-4">
                {LINKS.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.07 }}
                  >
                    <NavLink
                      to={link.to}
                      end
                      onClick={() => {
                        setOpen(false)
                        // already on this page: just go to the top
                        if (link.to === pathname) window.scrollTo({ top: 0, behavior: "smooth" })
                      }}
                      className={({ isActive }) =>
                        `block text-[clamp(2.25rem,7svh,3rem)] uppercase leading-[1.15] transition-all hover:translate-x-2 hover:text-[#f3c6d6] ${
                          isActive ? "text-[#f3c6d6]" : "text-white"
                        }`
                      }
                      style={FONT}
                    >
                      {link.label}
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <div className="px-5 pb-5 pt-2">
                <a href={`mailto:${EMAIL}`} className="text-sm text-white/90 transition hover:text-[#f3c6d6]">
                  {EMAIL}
                </a>
                <div className="mt-4 flex justify-between text-sm text-white/60">
                  {SOCIALS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-[#f3c6d6]"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default TopNav