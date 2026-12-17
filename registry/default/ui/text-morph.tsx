"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

const MOVE: Transition = { type: "spring", stiffness: 380, damping: 32, mass: 0.7 }
const FADE: Transition = { duration: 0.2, ease: "easeOut" }

export type TextMorphProps = Omit<React.ComponentPropsWithoutRef<"span">, "children"> & {
  /** The text to show. Change it and shared letters glide to their new places. */
  children: string
  transition?: Transition
}

/** Key each character by itself plus its occurrence count, so the second "n"
 * in the old text pairs with the second "n" in the new one. */
function toLetters(text: string) {
  const seen = new Map<string, number>()
  return Array.from(text).map((char) => {
    const n = seen.get(char) ?? 0
    seen.set(char, n + 1)
    return { key: `${char}-${n}`, char: char === " " ? " " : char }
  })
}

/**
 * Text that changes by keeping the letters both strings share and morphing
 * the rest: shared letters slide to their new positions while the others
 * fade and blur in or out. "Continue" → "Confirm" keeps C, o, n and i.
 */
export function TextMorph({
  children,
  transition = MOVE,
  className,
  ...props
}: TextMorphProps) {
  const reduceMotion = useReducedMotion()
  const id = React.useId()
  const letters = toLetters(children)
  const measureRef = React.useRef<HTMLSpanElement>(null)
  const [width, setWidth] = React.useState<number>()

  React.useLayoutEffect(() => {
    const el = measureRef.current
    if (!el) return
    const update = () => setWidth(el.getBoundingClientRect().width)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [children])

  return (
    <span className={cn("relative inline-flex whitespace-pre", className)} {...props}>
      <span className="sr-only">{children}</span>
      {/* Invisible copy of the target text: its width is what we animate to. */}
      <span ref={measureRef} aria-hidden className="invisible absolute whitespace-pre">
        {children}
      </span>
      <motion.span
        aria-hidden
        className="inline-flex"
        initial={false}
        animate={width === undefined ? undefined : { width }}
        transition={reduceMotion ? { duration: 0 } : transition}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map((letter) => (
            <motion.span
              key={`${id}-${letter.key}`}
              layout={reduceMotion ? false : "position"}
              initial={reduceMotion ? false : { opacity: 0, filter: "blur(3px)", y: 2 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: { duration: 0 } }
                  : { opacity: 0, filter: "blur(3px)", y: -2, transition: FADE }
              }
              transition={reduceMotion ? { duration: 0 } : { ...transition, opacity: FADE, filter: FADE }}
              className="inline-block"
            >
              {letter.char}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.span>
    </span>
  )
}
