"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"
import { Plus } from "lucide-react"

import { cn } from "@/lib/utils"

const SPRING: Transition = { type: "spring", stiffness: 260, damping: 18, mass: 0.9 }
/** Stagger between action blobs leaving or returning, in seconds. */
const STAGGER = 0.05
/** Alpha contrast and cutoff of the goo threshold. Higher = sharper edges. */
const GOO_CONTRAST = 20
const GOO_CUTOFF = 8

export type GooeyFilterProps = {
  id: string
  /** Blur radius before thresholding. Bigger blobs need more. */
  blur?: number
}

/** The SVG filter: blur the shapes, then threshold the alpha so nearby blurs
 * fuse into one surface. Render it once and point `filter: url(#id)` at it. */
export function GooeyFilter({ id, blur = 10 }: GooeyFilterProps) {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${GOO_CONTRAST} -${GOO_CUTOFF}`}
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  )
}

export type GooeyProps = React.ComponentPropsWithoutRef<"div"> & {
  blur?: number
}

/**
 * A layer whose children melt into each other when they get close. Put solid
 * shapes inside (Motion elements work) and animate them; keep text and icons
 * on a separate, unfiltered layer above, or they blur too.
 */
export function Gooey({ blur = 10, className, style, children, ...props }: GooeyProps) {
  const id = `goo-${React.useId().replace(/:/g, "")}`
  return (
    <div className={cn("relative", className)} style={{ filter: `url(#${id})`, ...style }} {...props}>
      <GooeyFilter id={id} blur={blur} />
      {children}
    </div>
  )
}

export type GooeyAction = {
  label: string
  icon: React.ReactNode
  onSelect?: () => void
}

export type GooeyMergeProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  actions: GooeyAction[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  direction?: "up" | "down" | "left" | "right"
  /** Diameter of each blob, in px. */
  size?: number
  /** Space between blobs when open, in px. */
  spacing?: number
  /** Accessible name of the toggle. */
  label?: string
  /** Classes for the blobs (their colour). */
  blobClassName?: string
}

const AXIS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
} as const

/**
 * A round button that splits into action buttons: each blob stretches out of
 * the main one and melts back into it on close, using the goo filter.
 */
export function GooeyMerge({
  actions,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  direction = "up",
  size = 48,
  spacing = 12,
  label = "Actions",
  blobClassName,
  className,
  ...props
}: GooeyMergeProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const reduceMotion = useReducedMotion()
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const groupId = React.useId()

  const setOpen = (next: boolean) => {
    setUncontrolled(next)
    onOpenChange?.(next)
  }

  const [dx, dy] = AXIS[direction]
  const position = (i: number) => {
    const d = open ? (i + 1) * (size + spacing) : 0
    return { x: dx * d, y: dy * d }
  }
  const delay = (i: number) => (open ? i : actions.length - 1 - i) * STAGGER
  const move = (i: number): Transition =>
    reduceMotion ? { duration: 0 } : { ...SPRING, delay: delay(i) }
  // Blur scales with size so the bridge between blobs looks the same.
  const blur = Math.round(size / 5)

  return (
    <div
      className={cn("relative inline-grid", className)}
      style={{ width: size, height: size }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false)
          toggleRef.current?.focus()
        }
      }}
      {...props}
    >
      {/* Blobs: filtered, decorative. */}
      <Gooey blur={blur} aria-hidden className="pointer-events-none absolute inset-0">
        {actions.map((action, i) => (
          <motion.div
            key={action.label}
            className={cn("absolute inset-0 rounded-full bg-primary", blobClassName)}
            initial={false}
            animate={{ ...position(i), scale: open ? 0.86 : 0.6 }}
            transition={move(i)}
          />
        ))}
        <div className={cn("absolute inset-0 rounded-full bg-primary", blobClassName)} />
      </Gooey>

      {/* Buttons: crisp icons on top, moving with the blobs. */}
      <div id={groupId} role="group" aria-label={label} className="absolute inset-0">
        {actions.map((action, i) => (
          <motion.button
            key={action.label}
            type="button"
            aria-label={action.label}
            title={action.label}
            tabIndex={open ? 0 : -1}
            aria-hidden={!open}
            onClick={() => {
              action.onSelect?.()
              setOpen(false)
              toggleRef.current?.focus()
            }}
            className={cn(
              "absolute inset-0 grid cursor-pointer place-items-center rounded-full text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/60 [&_svg]:size-[40%]",
              !open && "pointer-events-none"
            )}
            initial={false}
            animate={{ ...position(i), opacity: open ? 1 : 0, scale: open ? 0.86 : 0.6 }}
            transition={{ ...move(i), opacity: { duration: 0.15, delay: open ? delay(i) + 0.08 : 0 } }}
          >
            {action.icon}
          </motion.button>
        ))}
      </div>
      <button
        ref={toggleRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={groupId}
        onClick={() => setOpen(!open)}
        className="relative grid cursor-pointer place-items-center rounded-full text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
        style={{ width: size, height: size }}
      >
        <motion.span
          className="grid place-items-center"
          animate={{ rotate: open ? 135 : 0 }}
          transition={reduceMotion ? { duration: 0 } : SPRING}
        >
          <Plus style={{ width: size * 0.42, height: size * 0.42 }} />
        </motion.span>
      </button>
    </div>
  )
}
