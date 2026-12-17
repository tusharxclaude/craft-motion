"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

const SIZES = {
  sm: { width: 36, height: 20, knob: 16, pad: 2 },
  md: { width: 44, height: 24, knob: 20, pad: 2 },
  lg: { width: 56, height: 32, knob: 28, pad: 2 },
} as const

export type ToggleSquashProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "onChange" | "value" | "defaultChecked"
> & {
  /** Controlled state. */
  checked?: boolean
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: keyof typeof SIZES
  /** When set, a hidden input is rendered so the switch works inside a <form>. */
  name?: string
  value?: string
  /** Extra classes for the knob. */
  knobClassName?: string
}

/**
 * A switch whose knob stretches in the direction of travel (the leading edge
 * moves on a fast spring, the trailing edge on a slower one) and settles back
 * to a circle. Pressing and holding pre-stretches the knob, like iOS.
 */
export function ToggleSquash({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  name,
  value = "on",
  disabled,
  className,
  knobClassName,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: ToggleSquashProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked)
  const checked = checkedProp ?? uncontrolled
  const [pressed, setPressed] = React.useState(false)
  const reduceMotion = useReducedMotion()

  const s = SIZES[size]
  const travel = s.width - s.knob - s.pad * 2

  // The knob is described by its two edges, so each edge can lag differently.
  const left = useMotionValue(checked ? travel : 0)
  const right = useMotionValue((checked ? travel : 0) + s.knob)
  const width = useTransform(() => Math.max(right.get() - left.get(), s.knob * 0.8))
  // Squash vertically while stretched, so the knob keeps its "volume".
  const scaleY = useTransform(width, [s.knob, s.knob * 1.6], [1, 0.82], {
    clamp: true,
  })

  React.useEffect(() => {
    const base = checked ? travel : 0
    let l = base
    let r = base + s.knob
    if (pressed && !disabled && !reduceMotion) {
      // Lean toward where the knob is about to go.
      if (checked) l -= s.knob * 0.3
      else r += s.knob * 0.3
    }

    const lead: Transition = reduceMotion
      ? { duration: 0 }
      : { type: "spring", stiffness: 700, damping: 42 }
    const trail: Transition = reduceMotion
      ? { duration: 0 }
      : { type: "spring", stiffness: 200, damping: 22 }

    const movingRight = l + r > left.get() + right.get()
    const a = animate(left, l, movingRight ? trail : lead)
    const b = animate(right, r, movingRight ? lead : trail)
    return () => {
      a.stop()
      b.stop()
    }
  }, [checked, pressed, travel, s.knob, reduceMotion, disabled, left, right])

  const release = () => setPressed(false)

  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        data-state={checked ? "checked" : "unchecked"}
        disabled={disabled}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer rounded-full outline-none transition-colors duration-300",
          "focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-primary" : "bg-input dark:bg-input/80",
          className
        )}
        style={{ width: s.width, height: s.height }}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          const next = !checked
          setUncontrolled(next)
          onCheckedChange?.(next)
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (event.button === 0) setPressed(true)
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event)
          release()
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event)
          release()
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event)
          release()
        }}
        {...props}
      >
        <motion.span
          aria-hidden
          data-slot="toggle-squash-knob"
          className={cn(
            "pointer-events-none absolute rounded-full bg-background shadow-sm ring-1 ring-black/5",
            knobClassName
          )}
          style={{
            top: s.pad,
            left: s.pad,
            height: s.knob,
            x: left,
            width,
            scaleY,
          }}
        />
      </button>
      {name ? (
        <input
          type="checkbox"
          aria-hidden
          tabIndex={-1}
          hidden
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          readOnly
        />
      ) : null}
    </>
  )
}
