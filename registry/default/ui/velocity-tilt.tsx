"use client"

import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type HTMLMotionProps,
  type PanInfo,
} from "motion/react"

import { cn } from "@/lib/utils"

export type SwipeDirection = "left" | "right"

export type VelocityTiltProps = Omit<HTMLMotionProps<"div">, "drag" | "style"> & {
  /** Maximum tilt in degrees, reached at `maxVelocity`. */
  maxTilt?: number
  /** Drag speed (px/s) that produces the maximum tilt. */
  maxVelocity?: number
  /** "x" tilts like a playing card. `true` also tilts in 3D from vertical speed. */
  drag?: "x" | true
  /**
   * If set, a fast or long horizontal fling throws the card off-screen and
   * calls this. Otherwise the card always springs home.
   */
  onSwipe?: (direction: SwipeDirection) => void
  /** Offset in px that counts as a swipe. */
  swipeOffset?: number
  /** Velocity in px/s that counts as a swipe. */
  swipeVelocity?: number
  style?: React.CSSProperties
}

/**
 * A draggable card that tilts in proportion to how fast it's moving, not how
 * far. Slow drags stay level; flicks lean hard. The tilt is smoothed by a
 * spring so it never jitters.
 */
export function VelocityTilt({
  maxTilt = 16,
  maxVelocity = 1800,
  drag = "x",
  onSwipe,
  swipeOffset = 140,
  swipeVelocity = 700,
  className,
  style,
  onDragEnd,
  children,
  ...props
}: VelocityTiltProps) {
  const reduceMotion = useReducedMotion()
  const tilt = reduceMotion ? 0 : maxTilt
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const vx = useVelocity(x)
  const vy = useVelocity(y)

  const rotateTarget = useTransform(vx, [-maxVelocity, maxVelocity], [-tilt, tilt], {
    clamp: true,
  })
  const rotateXTarget = useTransform(vy, [-maxVelocity, maxVelocity], [tilt * 0.6, -tilt * 0.6], {
    clamp: true,
  })
  const smoothing = { stiffness: 320, damping: 28, mass: 0.5 }
  const rotate = useSpring(rotateTarget, smoothing)
  const rotateX = useSpring(rotateXTarget, smoothing)

  const goHome = (info?: PanInfo) => {
    const opts = { type: "spring" as const, stiffness: 400, damping: 30 }
    animate(x, 0, { ...opts, velocity: info?.velocity.x ?? 0 })
    animate(y, 0, { ...opts, velocity: info?.velocity.y ?? 0 })
  }

  const handleDragEnd = (event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    onDragEnd?.(event, info)
    const flung =
      Math.abs(info.offset.x) > swipeOffset || Math.abs(info.velocity.x) > swipeVelocity
    if (onSwipe && flung) {
      const direction: SwipeDirection =
        (Math.abs(info.velocity.x) > swipeVelocity ? info.velocity.x : info.offset.x) > 0
          ? "right"
          : "left"
      const distance = (typeof window === "undefined" ? 1000 : window.innerWidth) * 1.2
      animate(x, direction === "right" ? distance : -distance, {
        type: "spring",
        stiffness: 120,
        damping: 20,
        velocity: info.velocity.x,
        onComplete: () => onSwipe(direction),
      })
      return
    }
    goHome(info)
  }

  return (
    <motion.div
      drag={drag}
      dragMomentum={false}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: reduceMotion ? 1 : 1.02, cursor: "grabbing" }}
      style={{
        x,
        y,
        rotate,
        rotateX: drag === true ? rotateX : 0,
        transformPerspective: 800,
        touchAction: drag === "x" ? "pan-y" : "none",
        ...style,
      }}
      className={cn("cursor-grab select-none", className)}
      {...props}
    >
      {children}
    </motion.div>
  )
}
