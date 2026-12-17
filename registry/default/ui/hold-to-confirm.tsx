"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type HTMLMotionProps,
} from "motion/react"

import { cn } from "@/lib/utils"

type HoldState = "idle" | "holding" | "confirmed"

export type HoldToConfirmProps = Omit<
  HTMLMotionProps<"button">,
  "children" | "onClick" | "animate"
> & {
  /** Called once the ring is full. */
  onConfirm: () => void
  /** How long the user must hold, in ms. */
  duration?: number
  /** Label in the idle state. */
  children?: React.ReactNode
  /** Label while holding. Defaults to `children`. */
  holdingLabel?: React.ReactNode
  /** Label after confirming. */
  confirmedLabel?: React.ReactNode
  /** Return to idle this long after confirming, in ms. `false` keeps it confirmed. */
  resetAfter?: number | false
  variant?: "destructive" | "default"
}

/**
 * Press and hold while a ring fills. Releasing early drains the ring and
 * cancels. Use it for risky actions instead of a confirm dialog.
 * Works with pointer (mouse, touch, pen) and keyboard (hold Space or Enter).
 */
export function HoldToConfirm({
  onConfirm,
  duration = 1200,
  children = "Hold to delete",
  holdingLabel,
  confirmedLabel = "Done",
  resetAfter = 1600,
  variant = "destructive",
  disabled,
  className,
  ...props
}: HoldToConfirmProps) {
  const [state, setState] = React.useState<HoldState>("idle")
  const progress = useMotionValue(0)
  const fill = useTransform(progress, [0, 1], ["0%", "100%"])
  // A round linecap draws a dot at 0%; hide the arc until it has length.
  const arcOpacity = useTransform(progress, [0, 0.02], [0, 1])
  const controls = React.useRef<AnimationPlaybackControls | null>(null)
  const reduceMotion = useReducedMotion()
  const hintId = React.useId()

  const onConfirmRef = React.useRef(onConfirm)
  onConfirmRef.current = onConfirm

  const start = React.useCallback(() => {
    if (disabled || state === "confirmed") return
    setState("holding")
    controls.current?.stop()
    controls.current = animate(progress, 1, {
      duration: ((1 - progress.get()) * duration) / 1000,
      ease: "linear",
      onComplete: () => {
        setState("confirmed")
        if (typeof navigator !== "undefined") navigator.vibrate?.(12)
        onConfirmRef.current()
      },
    })
  }, [disabled, state, duration, progress])

  const cancel = React.useCallback(() => {
    if (progress.get() >= 1) return
    controls.current?.stop()
    setState("idle")
    controls.current = animate(
      progress,
      0,
      reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 40 }
    )
  }, [progress, reduceMotion])

  React.useEffect(() => {
    if (state !== "confirmed" || resetAfter === false) return
    const t = window.setTimeout(() => {
      progress.set(0)
      setState("idle")
    }, resetAfter)
    return () => window.clearTimeout(t)
  }, [state, resetAfter, progress])

  React.useEffect(() => () => controls.current?.stop(), [])

  const label =
    state === "confirmed"
      ? confirmedLabel
      : state === "holding"
        ? (holdingLabel ?? children)
        : children

  return (
    <motion.button
      type="button"
      data-state={state}
      disabled={disabled}
      aria-describedby={hintId}
      animate={{ scale: state === "holding" && !reduceMotion ? 0.97 : 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "relative isolate inline-flex h-10 cursor-pointer touch-none items-center gap-2 overflow-hidden rounded-full px-4 text-sm font-medium select-none outline-none [-webkit-touch-callout:none]",
        "focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        variant === "destructive"
          ? "bg-destructive/10 text-destructive dark:bg-destructive/20"
          : "bg-secondary text-secondary-foreground",
        className
      )}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start()
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault()
          start()
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") cancel()
      }}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      {...props}
    >
      {/* A soft wash that follows the ring, so progress reads at a glance. */}
      <motion.span
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 -z-10",
          variant === "destructive" ? "bg-destructive/15" : "bg-foreground/10"
        )}
        style={{ width: fill }}
      />
      <span aria-hidden className="relative grid size-5 place-items-center">
        <svg viewBox="0 0 20 20" className="size-5 -rotate-90">
          <circle cx="10" cy="10" r="8" fill="none" strokeWidth="2.5" className="stroke-current opacity-20" />
          <motion.circle
            cx="10"
            cy="10"
            r="8"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-current"
            style={{ pathLength: progress, opacity: arcOpacity }}
          />
        </svg>
        {state === "confirmed" ? (
          <motion.svg
            viewBox="0 0 20 20"
            className="absolute size-3"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 600, damping: 20 }}
          >
            <motion.path
              d="M4 10.5l4 4 8-9"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            />
          </motion.svg>
        ) : null}
      </span>
      <span className="relative whitespace-nowrap">{label}</span>
      <span id={hintId} className="sr-only">
        Press and hold to confirm. Release to cancel.
      </span>
    </motion.button>
  )
}
