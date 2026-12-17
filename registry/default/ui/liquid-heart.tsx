"use client"

import * as React from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

import { cn } from "@/lib/utils"

// Heart outline from Lucide (ISC licence), on a 24×24 grid.
const HEART =
  "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"

// Two periods of a sine-ish wave, 48 units wide, so sliding it by 24 loops seamlessly.
const WAVE =
  "M0 2 Q6 0 12 2 T24 2 T36 2 T48 2 V30 H0 Z"

const EMPTY = 24
const FULL = -2

export type LiquidHeartProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "onChange" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationEnd"
> & {
  liked?: boolean
  defaultLiked?: boolean
  onLikedChange?: (liked: boolean) => void
  /** Optional count shown beside the heart; it rolls when it changes. */
  count?: number
  /** Icon size in px. */
  size?: number
  /** Classes for the liquid (set a fill colour, e.g. `fill-rose-500`). */
  liquidClassName?: string
}

/**
 * A like button where the heart fills like liquid: the level rises on an
 * underdamped spring (so it sloshes), the surface waves, and the heart
 * wobbles. Unliking drains it.
 */
export function LiquidHeart({
  liked: likedProp,
  defaultLiked = false,
  onLikedChange,
  count,
  size = 24,
  className,
  liquidClassName,
  onClick,
  "aria-label": ariaLabel = "Like",
  ...props
}: LiquidHeartProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultLiked)
  const liked = likedProp ?? uncontrolled
  const reduceMotion = useReducedMotion()
  const clipId = React.useId()
  const [scope, animateScope] = useAnimate()

  const level = useMotionValue(liked ? FULL : EMPTY)
  const waveX = useMotionValue(0)
  const slosh = useMotionValue(0)
  const first = React.useRef(true)

  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (reduceMotion) {
      level.set(liked ? FULL : EMPTY)
      return
    }
    const controls = [
      animate(
        level,
        liked ? FULL : EMPTY,
        liked
          ? { type: "spring", stiffness: 90, damping: 9, mass: 0.8 }
          : { type: "spring", stiffness: 140, damping: 20 }
      ),
      animate(waveX, [0, -24], { duration: 0.7, ease: "linear", repeat: 2 }),
      animate(slosh, liked ? [0, 14, -10, 6, -3, 0] : [0, -8, 5, 0], {
        duration: liked ? 1.1 : 0.6,
        ease: "easeOut",
      }),
    ]
    if (liked && scope.current) {
      controls.push(
        animateScope(
          scope.current,
          { scale: [1, 0.82, 1.22, 0.94, 1.04, 1], rotate: [0, -10, 8, -4, 2, 0] },
          { duration: 0.75, ease: "easeOut" }
        )
      )
    } else if (scope.current) {
      controls.push(animateScope(scope.current, { scale: [1, 0.9, 1] }, { duration: 0.3 }))
    }
    return () => controls.forEach((c) => c.stop())
  }, [liked, reduceMotion, level, waveX, slosh, scope, animateScope])

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={ariaLabel}
      data-state={liked ? "on" : "off"}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full p-1.5 text-sm font-medium tabular-nums outline-none transition-colors",
        "focus-visible:ring-3 focus-visible:ring-ring/50",
        liked ? "text-rose-500" : "text-muted-foreground hover:text-foreground",
        className
      )}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        const next = !liked
        setUncontrolled(next)
        onLikedChange?.(next)
      }}
      {...props}
    >
      <svg
        ref={scope}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden
        className="overflow-visible"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={HEART} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <motion.g style={{ y: level, rotate: slosh, originX: "12px", originY: "12px" }}>
            <motion.path
              d={WAVE}
              style={{ x: waveX }}
              className={cn("fill-rose-500", liquidClassName)}
            />
          </motion.g>
        </g>
        <path
          d={HEART}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {count !== undefined ? (
        <span className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={count}
              initial={reduceMotion ? { opacity: 0 } : { y: liked ? 12 : -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { y: liked ? -12 : 12, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </span>
      ) : null}
    </button>
  )
}
