"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type BorderBeamProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** Length of the light, in px. */
  size?: number
  /** Seconds for one lap. */
  duration?: number
  /** Seconds to wait before the first lap. */
  delay?: number
  /** Width of the border the beam lights up, in px. Match your border. */
  borderWidth?: number
  /** Corner radius of the path, in px. Defaults to the parent's radius. */
  radius?: number
  colorFrom?: string
  colorTo?: string
  /** Travel counter-clockwise. */
  reverse?: boolean
}

/**
 * A small light that travels around its parent's border. Drop it inside any
 * `relative` element with a border (a card, an input wrapper); it fills the
 * parent, follows its rounded corners, and only paints on the border ring.
 */
export function BorderBeam({
  size = 72,
  duration = 6,
  delay = 0,
  borderWidth = 1,
  radius: radiusProp,
  colorFrom = "#38bdf8",
  colorTo = "#a78bfa",
  reverse = false,
  className,
  style,
  ...props
}: BorderBeamProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const [radius, setRadius] = React.useState(radiusProp ?? 0)

  React.useLayoutEffect(() => {
    if (radiusProp !== undefined) return setRadius(radiusProp)
    const parent = ref.current?.parentElement
    if (parent) setRadius(parseFloat(getComputedStyle(parent).borderTopLeftRadius) || 0)
  }, [radiusProp])

  // Paint only the border ring: the padding box is cut out of the border box.
  const ring = "linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0) border-box"

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute -inset-[var(--beam-width)] rounded-[inherit] border-solid border-transparent", className)}
      style={
        {
          "--beam-width": `${borderWidth}px`,
          borderWidth,
          mask: ring,
          maskComposite: "exclude",
          WebkitMask: ring,
          WebkitMaskComposite: "xor",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <motion.div
        className="absolute aspect-square"
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${radius}px)`,
          background: `linear-gradient(to ${reverse ? "left" : "right"}, transparent, ${colorFrom}, ${colorTo})`,
        }}
        initial={{ offsetDistance: reverse ? "100%" : "0%" }}
        animate={
          reduceMotion
            ? { offsetDistance: "12%" }
            : { offsetDistance: reverse ? ["100%", "0%"] : ["0%", "100%"] }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration, delay, ease: "linear", repeat: Infinity }
        }
      />
    </div>
  )
}
