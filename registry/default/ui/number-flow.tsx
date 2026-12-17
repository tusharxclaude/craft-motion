"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

const ROLL: Transition = { type: "spring", stiffness: 280, damping: 26, mass: 0.8 }
/** How far a digit travels as it rolls, as a fraction of the line height. */
const TRAVEL = "100%"

export type NumberFlowProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  value: number
  /** Formatting, passed to Intl.NumberFormat (currency, decimals, compact, …). */
  format?: Intl.NumberFormatOptions
  locale?: string
  prefix?: string
  suffix?: string
  transition?: Transition
}

type Part = { key: string; char: string; digit: boolean }

/** Split the formatted string into parts keyed from the right, so the units
 * digit stays in the same slot as the number grows or shrinks. */
function toParts(text: string): Part[] {
  const chars = Array.from(text)
  let digitIndex = 0
  let otherIndex = 0
  const parts: Part[] = []
  for (let i = chars.length - 1; i >= 0; i--) {
    const char = chars[i]
    const digit = char >= "0" && char <= "9"
    parts.unshift({
      key: digit ? `d${digitIndex++}` : `s${otherIndex++}`,
      char,
      digit,
    })
  }
  return parts
}

/**
 * A number whose digits roll one by one: up when the value rises, down when
 * it falls. Only the digits that change move. Digits use tabular figures, so
 * nothing beside the number shifts while it rolls.
 */
export function NumberFlow({
  value,
  format,
  locale,
  prefix = "",
  suffix = "",
  transition = ROLL,
  className,
  ...props
}: NumberFlowProps) {
  const reduceMotion = useReducedMotion()
  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locale, format),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale, JSON.stringify(format)]
  )
  const text = `${prefix}${formatter.format(value)}${suffix}`
  const parts = toParts(text)

  // Direction of the latest change: 1 rolls up (rising), -1 rolls down.
  const [previous, setPrevious] = React.useState(value)
  const [direction, setDirection] = React.useState(1)
  if (value !== previous) {
    setPrevious(value)
    setDirection(value > previous ? 1 : -1)
  }

  // Digits present on first paint appear in place; later ones roll in.
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  const t = reduceMotion ? { duration: 0 } : transition

  return (
    <span
      className={cn("inline-flex items-baseline whitespace-pre tabular-nums", className)}
      {...props}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {parts.map((part) =>
          part.digit ? (
            <Digit
              key={part.key}
              char={part.char}
              direction={direction}
              animateIn={mounted}
              transition={t}
            />
          ) : (
            <span key={part.key}>{part.char}</span>
          )
        )}
      </span>
    </span>
  )
}

function Digit({
  char,
  direction,
  animateIn,
  transition,
}: {
  char: string
  direction: number
  animateIn: boolean
  transition: Transition
}) {
  return (
    // An invisible "0" fixes the slot width; the rolling digits sit on top.
    <span className="relative inline-grid overflow-hidden *:[grid-area:1/1]">
      <span className="invisible">0</span>
      <AnimatePresence initial={animateIn} custom={direction}>
        <motion.span
          key={char}
          custom={direction}
          variants={{
            enter: (d: number) => ({ y: d > 0 ? TRAVEL : `-${TRAVEL}`, opacity: 0 }),
            center: { y: "0%", opacity: 1 },
            exit: (d: number) => ({ y: d > 0 ? `-${TRAVEL}` : TRAVEL, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
          className="text-center"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
