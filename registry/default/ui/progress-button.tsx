"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

export type ProgressStatus = "idle" | "loading" | "success" | "error"

const HEIGHTS = { sm: 32, md: 40, lg: 48 } as const
const BAR_HEIGHT = 6

export type ProgressButtonProps = Omit<
  HTMLMotionProps<"button">,
  "onClick" | "children" | "animate"
> & {
  /**
   * Return a promise and the button runs the whole sequence itself:
   * loading while pending, then success (resolved) or error (rejected).
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
  /** Control the state yourself instead of returning a promise. */
  status?: ProgressStatus
  onStatusChange?: (status: ProgressStatus) => void
  /** Shrink into a round spinner, or into a thin progress bar. */
  variant?: "spinner" | "bar"
  /** 0 to 1. Makes the bar determinate. Ignored by the spinner. */
  progress?: number
  size?: keyof typeof HEIGHTS
  /** How long success/error shows before returning to idle, in ms. */
  resultDuration?: number
  children: React.ReactNode
  successClassName?: string
  errorClassName?: string
}

const SPRING: Transition = { type: "spring", stiffness: 380, damping: 32 }
const FADE: Transition = { duration: 0.15 }

/**
 * A button that shrinks into a spinner (or a progress bar) after the click,
 * then draws a tick when the work finishes. An invisible copy of the label
 * reserves the button's full width, so neighbours never move.
 */
export function ProgressButton({
  onClick,
  status: statusProp,
  onStatusChange,
  variant = "spinner",
  progress,
  size = "md",
  resultDuration = 1400,
  children,
  className,
  successClassName,
  errorClassName,
  disabled,
  ...props
}: ProgressButtonProps) {
  const [internal, setInternal] = React.useState<ProgressStatus>("idle")
  const status = statusProp ?? internal
  const reduceMotion = useReducedMotion()
  const ghostRef = React.useRef<HTMLSpanElement>(null)
  const [fullWidth, setFullWidth] = React.useState<number>()
  const mounted = React.useRef(true)
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const setStatus = React.useCallback(
    (next: ProgressStatus) => {
      if (!mounted.current) return
      setInternal(next)
      onStatusChange?.(next)
    },
    [onStatusChange]
  )

  // The ghost never animates, so it always reports the idle width.
  React.useLayoutEffect(() => {
    const el = ghostRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setFullWidth(el.offsetWidth))
    ro.observe(el)
    setFullWidth(el.offsetWidth)
    return () => ro.disconnect()
  }, [])

  // Return to idle after showing the result (uncontrolled mode only).
  React.useEffect(() => {
    if (statusProp !== undefined) return
    if (status !== "success" && status !== "error") return
    const t = window.setTimeout(() => setStatus("idle"), resultDuration)
    return () => window.clearTimeout(t)
  }, [status, statusProp, resultDuration, setStatus])

  const h = HEIGHTS[size]
  const busy = status !== "idle"
  const asBar = variant === "bar" && status === "loading"

  const target = {
    width: !busy || asBar ? fullWidth : h,
    height: asBar ? BAR_HEIGHT : h,
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (busy) return
    const result = onClick?.(event)
    if (statusProp !== undefined) return
    if (result && typeof (result as Promise<unknown>).then === "function") {
      setStatus("loading")
      ;(result as Promise<unknown>).then(
        () => setStatus("success"),
        () => setStatus("error")
      )
    }
  }

  const base = cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-5 text-sm font-medium whitespace-nowrap",
    size === "sm" && "px-4 text-xs",
    size === "lg" && "px-6 text-base"
  )

  return (
    <span className="inline-grid place-items-center align-middle" style={{ height: h }}>
      {/* Reserves the idle footprint. */}
      <span ref={ghostRef} aria-hidden className={cn(base, "invisible [grid-area:1/1]")} style={{ height: h }}>
        {children}
      </span>
      <motion.button
        type="button"
        data-status={status}
        aria-busy={status === "loading"}
        disabled={disabled}
        aria-disabled={busy || undefined}
        onClick={handleClick}
        initial={false}
        animate={{
          width: target.width ?? "auto",
          height: target.height,
          x: status === "error" && !reduceMotion ? [0, -6, 6, -4, 4, 0] : 0,
        }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { ...SPRING, x: { duration: 0.4, ease: "easeInOut" } }
        }
        className={cn(
          base,
          "relative overflow-hidden p-0 outline-none transition-colors [grid-area:1/1]",
          "cursor-pointer focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          "bg-primary text-primary-foreground",
          asBar && "bg-primary/15",
          status === "success" && successClassName,
          status === "error" && (errorClassName ?? "bg-destructive text-white"),
          className
        )}
        {...props}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {status === "idle" ? (
            <motion.span
              key="label"
              className={base}
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(4px)" }}
              transition={FADE}
            >
              {children}
            </motion.span>
          ) : status === "loading" && variant === "bar" ? (
            <motion.span
              key="bar"
              aria-hidden
              className="absolute inset-0 overflow-hidden rounded-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={FADE}
            >
              {progress === undefined ? (
                <motion.span
                  className="absolute inset-y-0 w-1/3 rounded-full bg-primary"
                  animate={reduceMotion ? { left: "33%" } : { left: ["-35%", "100%"] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                />
              ) : (
                <motion.span
                  className="absolute inset-y-0 left-0 rounded-full bg-primary"
                  animate={{ width: `${Math.min(Math.max(progress, 0), 1) * 100}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 30 }}
                />
              )}
            </motion.span>
          ) : status === "loading" ? (
            <motion.span
              key="spinner"
              aria-hidden
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={FADE}
            >
              <motion.svg
                viewBox="0 0 24 24"
                className="size-5"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              >
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
                <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </motion.svg>
            </motion.span>
          ) : (
            <motion.svg
              key={status}
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
            >
              <motion.path
                d={status === "success" ? "M5 12.5l4.5 4.5L19 7.5" : "M7 7l10 10M17 7L7 17"}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : 0.1, ease: "easeOut" }}
              />
            </motion.svg>
          )}
        </AnimatePresence>
        <span className="sr-only" aria-live="polite">
          {status === "loading" ? "Loading" : status === "success" ? "Done" : status === "error" ? "Failed" : ""}
        </span>
      </motion.button>
    </span>
  )
}
