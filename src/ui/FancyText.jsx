import { motion } from "framer-motion"
import "@fontsource/bebas-neue" // tall condensed letters
import "@fontsource/pirata-one" // gothic first letter

// blue + orange edge glow, like a camera lens
const glow = "-2px 0 rgba(70,130,255,0.55), 2px 0 rgba(255,110,40,0.55), 0 0 18px rgba(255,200,215,0.35)"

/**
 * <FancyText lines={["Clean code whispers", "Great craft speaks"]} />
 * First letter of every word is gothic. Words rise in on scroll.
 */
function FancyText({ lines, as: Tag = "h2", className = "" }) {
  let n = 0
  return (
    <Tag
      className={`uppercase leading-[0.92] text-[#f8d9e0] ${className}`}
      style={{ fontFamily: '"Bebas Neue", sans-serif', fontWeight: 400, textShadow: glow }}
    >
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line) => (
        <span key={line} aria-hidden="true" className="block">
          {line.split(" ").map((word, i) => (
            <motion.span
              key={word + i}
              className="mx-[0.1em] inline-block whitespace-nowrap"
              initial={{ opacity: 0, y: "0.6em", rotate: 6 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: false, amount: 0.6 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: n++ * 0.08 }}
            >
              {word.startsWith("“") && "“"}
              <span style={{ fontFamily: '"Pirata One", serif', fontSize: "1.08em" }}>
                {word.replace("“", "")[0]}
              </span>
              {word.replace("“", "").slice(1)}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

export default FancyText