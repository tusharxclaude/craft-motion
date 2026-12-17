"use client"

import * as React from "react"
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export type MagneticButtonProps = Omit<
  React.ComponentPropsWithoutRef<typeof motion.button>,
  "style"
> & {
  /** Fraction of the cursor offset the button follows (0 to 1). */
  strength?: number
  /** Distance in px beyond the button's edge where the pull starts. */
  radius?: number
  /** How much further the label travels than the button, for depth. 0 disables. */
  parallax?: number
  style?: React.CSSProperties
  /** Classes for the outer, non-moving hit area. */
  wrapperClassName?: string
}

const SPRING = { stiffness: 260, damping: 18, mass: 0.6 }

/**
 * A button that leans toward the cursor as it gets close and springs back
 * when it leaves. Mouse only: touch and reduced-motion users get a plain button.
 */
export function MagneticButton({
  strength = 0.35,
  radius = 80,
  parallax = 0.35,
  className,
  wrapperClassName,
  children,
  ...props
}: MagneticButtonProps) {
  // Measure the wrapper, which never moves, so the pull doesn't feed back on itself.
  const wrapperRef = React.useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const x = useSpring(0, SPRING)
  const y = useSpring(0, SPRING)
  const labelX = useTransform(x, (v) => v * parallax)
  const labelY = useTransform(y, (v) => v * parallax)

  React.useEffect(() => {
    if (reduceMotion) return
    const el = wrapperRef.current
    if (!el) return

    const reset = () => {
      x.set(0)
      y.set(0)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      // Distance from the button's edge (0 when inside).
      const ox = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
      const oy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
      const d = Math.hypot(ox, oy)
      if (d > radius) return reset()
      // Ease the pull in as the cursor approaches, so entry is continuous.
      const falloff = 1 - d / radius
      x.set(dx * strength * falloff)
      y.set(dy * strength * falloff)
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", reset)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", reset)
    }
  }, [reduceMotion, radius, strength, x, y])

  return (
    <span ref={wrapperRef} className={cn("inline-flex", wrapperClassName)}>
      <motion.button
        type="button"
        style={{ x, y }}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground outline-none",
          "focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        {...props}
      >
        <motion.span
          className="inline-flex items-center gap-2"
          style={parallax ? { x: labelX, y: labelY } : undefined}
        >
          {children as React.ReactNode}
        </motion.span>
      </motion.button>
    </span>
  )
}
