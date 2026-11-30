import { useRef, useState } from "react"
import emailjs from "@emailjs/browser"
import toast, { Toaster } from "react-hot-toast"
import { MotionConfig, motion } from "framer-motion"
import { Github, Instagram, Linkedin, Mail, MapPin, Youtube } from "lucide-react"
import "@fontsource/bebas-neue"
import "@fontsource/pirata-one"

// ── Edit your details here ──
const EMAIL = "abuhurara.dev@gmail.com"
const LOCATION = "Lahore, Pakistan"
const SOCIALS = [
  { label: "GitHub", href: "https://github.com/hurayracodes", Icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/hurayracodes/", Icon: Linkedin },
  { label: "YouTube", href: "https://www.youtube.com/@jsbytelogic", Icon: Youtube },
  { label: "Instagram", href: "https://www.instagram.com/hurayracodes/", Icon: Instagram },
]
const FIELDS = [
  { name: "name", type: "text", label: "Your name", hint: "What's your good name?", auto: "name" },
  { name: "email", type: "email", label: "Your email", hint: "What's your email address?", auto: "email" },
  { name: "message", label: "Your message", hint: "How can I help you?" },
]
const EMPTY = { name: "", email: "", message: "" }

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

const ease = [0.22, 1, 0.36, 1]

const inputClass =
  "w-full rounded-none border-0 border-b-2 border-[#1d100a]/30 bg-transparent px-0 py-3 text-base sm:text-lg text-[#1d100a] placeholder:text-[#1d100a]/65 transition-colors hover:border-[#1d100a]/60 focus:border-[#1d100a] focus:outline-none focus:shadow-[0_2px_0_#1d100a]"

function Contact() {
  const formRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState(EMPTY)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((old) => ({ ...old, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

    if (!serviceId || !templateId || !publicKey) {
      console.error("EmailJS: missing VITE_EMAILJS_* variables in .env")
      toast.error(`The form is not working right now. Email me at ${EMAIL}`)
      return
    }

    setLoading(true)
    try {
      await emailjs.sendForm(serviceId, templateId, formRef.current, publicKey)
      setForm(EMPTY)
      toast.success("Message sent")
    } catch (error) {
      console.error("EmailJS error:", error)
      toast.error(`Message not sent. Try again, or email me at ${EMAIL}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <section id="contact" className="dark relative overflow-hidden bg-[#000000] font-sans text-[#fff4ee]">
        {/* bottom center, so it does not cover the menu button */}
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 5000,
            style: { background: "#1d100a", color: "#fff4ee", border: "1px solid #f3c6d6", maxWidth: 420 },
            success: { iconTheme: { primary: "#f3c6d6", secondary: "#1d100a" } },
            error: { iconTheme: { primary: "#ff7a45", secondary: "#1d100a" } },
          }}
        />

        <div className="mx-auto grid w-full max-w-7xl content-center gap-x-16 px-5 pb-24 pt-28 lg:min-h-svh lg:grid-cols-[1.05fr_0.95fr] lg:grid-rows-[auto_auto] lg:px-12">
          {/* Heading */}
          <div>
            <h1
              className="text-[clamp(3.25rem,7vw,6.5rem)] uppercase leading-[0.9] text-[#f3c6d6]"
              style={FONT}
            >
              {["Let’s bring your", "ideas to life"].map((line, i) => (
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
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-[#fff4ee]/72">
              Have a project, a job or a question? Send a message with the form, or email me directly.
            </p>
          </div>

          {/* Form */}
          <motion.div
            className="relative mt-12 self-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.25 }}
          >
            {/* sunrise glow behind the card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-16 opacity-40 blur-3xl"
              style={{ background: "radial-gradient(closest-side, #f6a97c, transparent)" }}
            />
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="relative flex flex-col gap-8 rounded-[2rem] bg-[#f6c9a8] p-6 text-[#1d100a] sm:p-10"
            >
              {FIELDS.map(({ name, type, label, hint, auto }) => (
                <div key={name}>
                  <label htmlFor={name} className="block text-sm font-semibold">
                    {label}
                  </label>
                  {type ? (
                    <input
                      id={name}
                      name={name}
                      type={type}
                      autoComplete={auto}
                      value={form[name]}
                      onChange={handleChange}
                      placeholder={hint}
                      required
                      className={inputClass}
                    />
                  ) : (
                    <textarea
                      id={name}
                      name={name}
                      rows={4}
                      value={form[name]}
                      onChange={handleChange}
                      placeholder={hint}
                      required
                      className={`${inputClass} resize-none`}
                    />
                  )}
                </div>
              ))}

              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer rounded-full bg-[#000000] px-6 py-4 text-lg font-semibold text-[#f3c6d6] transition hover:-translate-y-0.5 hover:bg-[#2a160e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d100a] disabled:cursor-wait disabled:opacity-60"
              >
                {loading ? "Sending…" : "Send message"}
              </button>
            </form>
          </motion.div>

          {/* Direct contact */}
          <div className="mt-14 self-start lg:mt-12">
            <a
              href={`mailto:${EMAIL}`}
              className="flex items-center gap-4 border-t border-[#f3c6d6]/25 py-5 text-lg text-[#fff4ee] transition hover:text-[#f3c6d6] sm:text-xl"
            >
              <Mail aria-hidden="true" className="h-5 w-5 shrink-0 text-[#f6c9a8]" />
              <span className="break-all">{EMAIL}</span>
            </a>
            <p className="flex items-center gap-4 border-t border-[#f3c6d6]/25 py-5 text-lg sm:text-xl">
              <MapPin aria-hidden="true" className="h-5 w-5 shrink-0 text-[#f6c9a8]" />
              {LOCATION}
            </p>
            <ul className="flex flex-wrap gap-3 border-t border-[#f3c6d6]/25 pt-6">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-full border border-[#f3c6d6]/35 px-4 py-2.5 text-sm text-[#f3c6d6] transition hover:bg-[#f3c6d6] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6c9a8]"
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}

export default Contact