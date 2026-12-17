"use client"

import * as React from "react"
import {
  motion,
  useAnimate,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

const SIZES = {
  sm: { height: "h-8", text: "text-xs", icon: 14, gap: "gap-1.5", pad: "px-3" },
  md: { height: "h-9", text: "text-sm", icon: 16, gap: "gap-2", pad: "px-3.5" },
  lg: { height: "h-10", text: "text-sm", icon: 18, gap: "gap-2", pad: "px-4" },
} as const

const SPRING: Transition = { type: "spring", stiffness: 520, damping: 30 }
const DRAW: Transition = { duration: 0.32, ease: [0.65, 0, 0.35, 1], delay: 0.06 }
const SWAP: Transition = { duration: 0.18, ease: "easeOut" }

export type CopyButtonProps = Omit<
  HTMLMotionProps<"button">,
  "children" | "onClick" | "value" | "onCopy" | "onError"
> & {
  /** Text to copy, or a function that returns it at click time. */
  value: string | (() => string)
  label?: React.ReactNode
  copiedLabel?: React.ReactNode
  /** Show only the icon. Pass an aria-label. */
  iconOnly?: boolean
  size?: keyof typeof SIZES
  /** How long the tick stays, in ms. Each new click restarts it. */
  resetAfter?: number
  onCopy?: (text: string) => void
  onError?: (error: unknown) => void
}

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fall through to the legacy path (e.g. insecure context).
    }
  }
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand("copy")
  area.remove()
  if (!ok) throw new Error("Copy failed")
}

/**
 * A copy button whose icon morphs into a drawn tick while the label swaps to
 * "Copied". Both labels share one grid cell, so the button never changes
 * width. Rapid clicks restart the timer instead of stacking animations.
 */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  iconOnly = false,
  size = "md",
  resetAfter = 1500,
  onCopy,
  onError,
  className,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)
  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const reduceMotion = useReducedMotion()
  const s = SIZES[size]

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const text = typeof value === "function" ? value() : value
    try {
      await writeClipboard(text)
    } catch (error) {
      onError?.(error)
      return
    }
    onCopy?.(text)
    setCopied(true)
    // A small press bump on every click, including repeats while copied.
    if (!reduceMotion) animate(scope.current, { scale: [1, 0.94, 1] }, { duration: 0.22 })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), resetAfter)
  }

  const swap = reduceMotion ? { duration: 0 } : SWAP

  return (
    <motion.button
      type="button"
      ref={scope}
      onClick={copy}
      data-state={copied ? "copied" : "idle"}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border bg-background font-medium shadow-xs outline-none transition-colors select-none",
        "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        s.height,
        s.text,
        iconOnly ? "aspect-square" : cn(s.gap, s.pad),
        className
      )}
      {...props}
    >
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="shrink-0 overflow-visible"
      >
        <motion.g
          initial={false}
          animate={
            copied
              ? { opacity: 0, scale: 0.4, rotate: -20 }
              : { opacity: 1, scale: 1, rotate: 0 }
          }
          transition={reduceMotion ? { duration: 0 } : SPRING}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <rect x="8" y="8" width="13" height="13" rx="2.5" />
          <path d="M5 15.5A2.5 2.5 0 0 1 3 13V5.5A2.5 2.5 0 0 1 5.5 3H13a2.5 2.5 0 0 1 2.5 2" />
        </motion.g>
        <motion.path
          d="M4.5 12.5l5 5L19.5 7"
          initial={false}
          animate={
            copied ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : copied
                ? DRAW
                : { duration: 0.15 }
          }
        />
      </svg>
      {iconOnly ? null : (
        // Both labels live in one grid cell; the wider one sets the width.
        <span className="grid *:[grid-area:1/1]">
          <motion.span
            initial={false}
            animate={copied ? { opacity: 0, y: -6, filter: "blur(2px)" } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={swap}
            aria-hidden={copied}
          >
            {label}
          </motion.span>
          <motion.span
            initial={false}
            animate={copied ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 6, filter: "blur(2px)" }}
            transition={swap}
            aria-hidden={!copied}
          >
            {copiedLabel}
          </motion.span>
        </span>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </motion.button>
  )
}
