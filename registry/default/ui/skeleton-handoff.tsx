"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

export type SkeletonHandoffProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "children"
> & {
  loading: boolean
  /** Placeholder shown while loading. Size it like the real content. */
  skeleton: React.ReactNode
  children: React.ReactNode
  /** Crossfade length in seconds. */
  duration?: number
}

/**
 * Crossfades a loading skeleton into the real content in the same spot.
 * Both layers share one grid cell during the handoff, so the box never
 * collapses or jumps. Pair it with <SkeletonLine> so placeholder lines take
 * the exact line-height of the text they stand in for.
 */
export function SkeletonHandoff({
  loading,
  skeleton,
  children,
  duration = 0.35,
  className,
  ...props
}: SkeletonHandoffProps) {
  const reduceMotion = useReducedMotion()
  const t = { duration: reduceMotion ? 0 : duration, ease: [0.2, 0, 0, 1] as const }

  return (
    <div
      aria-busy={loading}
      className={cn("grid *:[grid-area:1/1]", className)}
      {...props}
    >
      <AnimatePresence initial={false}>
        {loading ? (
          <motion.div
            key="skeleton"
            aria-hidden
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={t}
          >
            {skeleton}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={t}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export type SkeletonLineProps = React.ComponentPropsWithoutRef<"span"> & {
  /** Any CSS width, e.g. "60%" or 120. */
  width?: React.CSSProperties["width"]
}

/**
 * One line of placeholder text. Its height is `1lh`, so give it the same
 * typography classes as the real text (e.g. `text-sm`) and the heights match.
 */
export function SkeletonLine({ width = "100%", className, style, ...props }: SkeletonLineProps) {
  return (
    <span
      data-slot="skeleton-line"
      className={cn("flex h-[1lh] items-center", className)}
      style={{ width, ...style }}
      {...props}
    >
      <span className="h-[0.75em] w-full animate-pulse rounded-sm bg-muted" />
    </span>
  )
}
