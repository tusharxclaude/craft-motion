"use client"

import * as React from "react"
import {
  motion,
  useAnimate,
  useReducedMotion,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

export type BotState = "idle" | "listening" | "talking"

const SPRING: Transition = { type: "spring", stiffness: 300, damping: 20 }
/** Range between idle blinks, in ms. */
const BLINK_EVERY = [2200, 5200] as const

/** Eye, mouth and head pose per state. Mouth values scale a 12×3 bar. */
const POSES = {
  idle: { eyeScaleY: 1, eyeScale: 1, mouthX: 1, mouthY: 1, tilt: 0 },
  listening: { eyeScaleY: 1, eyeScale: 1.2, mouthX: 0.5, mouthY: 1.4, tilt: -7 },
  talking: { eyeScaleY: 0.75, eyeScale: 1, mouthX: 0.9, mouthY: 2.4, tilt: 0 },
} as const

export type BotAvatarProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  state?: BotState
  /** Width and height in px. */
  size?: number
  /** Accessible name; the state is appended. */
  label?: string
  /** Classes for the face (its colour comes from `text-*`). */
  faceClassName?: string
}

/**
 * A small animated face for an AI agent. Idle: it floats, blinks and glances
 * around. Listening: eyes widen, head tilts, a ring pulses. Talking: the
 * mouth moves in an uneven rhythm and the eyes smile.
 */
export function BotAvatar({
  state = "idle",
  size = 48,
  label = "AI assistant",
  faceClassName,
  className,
  ...props
}: BotAvatarProps) {
  const reduceMotion = useReducedMotion()
  const [eyes, animateEyes] = useAnimate<SVGGElement>()
  const pose = POSES[state]

  // Blinks and glances while idle or listening.
  React.useEffect(() => {
    if (reduceMotion || state === "talking") return
    let timer: ReturnType<typeof setTimeout>
    let cancelled = false
    const schedule = () => {
      const [min, max] = BLINK_EVERY
      timer = setTimeout(async () => {
        if (cancelled || !eyes.current) return
        if (state === "idle" && Math.random() < 0.35) {
          const glance = Math.random() < 0.5 ? -2.5 : 2.5
          await animateEyes(eyes.current, { x: [0, glance, glance, 0] }, { duration: 1.4, times: [0, 0.15, 0.8, 1] })
        } else {
          await animateEyes(eyes.current, { scaleY: [1, 0.1, 1] }, { duration: 0.16 })
        }
        if (!cancelled) schedule()
      }, min + Math.random() * (max - min))
    }
    schedule()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [state, reduceMotion, eyes, animateEyes])

  const still = reduceMotion

  return (
    <div
      role="img"
      aria-label={`${label}, ${state}`}
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      {...props}
    >
      {/* Listening ring */}
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full border-2 border-current text-primary/40"
        initial={false}
        animate={
          state === "listening" && !still
            ? { scale: [0.85, 1.15], opacity: [0.8, 0] }
            : { scale: 0.85, opacity: state === "listening" ? 0.6 : 0 }
        }
        transition={
          state === "listening" && !still
            ? { duration: 1.3, repeat: Infinity, ease: "easeOut" }
            : { duration: 0.2 }
        }
      />
      <motion.svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        aria-hidden
        className={cn("relative overflow-visible text-primary", faceClassName)}
        initial={false}
        animate={
          still
            ? { rotate: pose.tilt, y: 0 }
            : state === "idle"
              ? { rotate: 0, y: [0, -1.5, 0] }
              : { rotate: pose.tilt, y: 0 }
        }
        transition={
          !still && state === "idle"
            ? { y: { duration: 3, repeat: Infinity, ease: "easeInOut" }, rotate: SPRING }
            : SPRING
        }
      >
        {/* Antenna */}
        <line x1="32" y1="12" x2="32" y2="5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <motion.circle
          cx="32"
          cy="5"
          r="3.5"
          fill="currentColor"
          initial={false}
          animate={
            state !== "idle" && !still
              ? { opacity: [1, 0.35, 1], scale: [1, 1.25, 1] }
              : { opacity: 1, scale: 1 }
          }
          transition={
            state !== "idle" && !still
              ? { duration: state === "talking" ? 0.5 : 1.1, repeat: Infinity }
              : { duration: 0.2 }
          }
        />
        {/* Head */}
        <rect x="8" y="12" width="48" height="44" rx="16" fill="currentColor" />
        {/* Eyes */}
        <motion.g
          initial={false}
          animate={{ scale: pose.eyeScale }}
          transition={still ? { duration: 0 } : SPRING}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <g ref={eyes} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            {[23, 41].map((cx) => (
              <motion.ellipse
                key={cx}
                cx={cx}
                cy="31"
                rx="4"
                ry="5"
                className="fill-background"
                initial={false}
                animate={{ scaleY: pose.eyeScaleY }}
                transition={still ? { duration: 0 } : SPRING}
              />
            ))}
          </g>
        </motion.g>
        {/* Mouth */}
        <motion.rect
          x="26"
          y="42.5"
          width="12"
          height="3"
          rx="1.5"
          className="fill-background"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={false}
          animate={
            state === "talking" && !still
              ? { scaleX: [0.9, 0.7, 1, 0.6, 0.95, 0.8], scaleY: [1, 2.8, 1.4, 3, 1.2, 2.2] }
              : { scaleX: pose.mouthX, scaleY: pose.mouthY }
          }
          transition={
            state === "talking" && !still
              ? { duration: 1.1, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }
              : still
                ? { duration: 0 }
                : SPRING
          }
        />
      </motion.svg>
    </div>
  )
}
