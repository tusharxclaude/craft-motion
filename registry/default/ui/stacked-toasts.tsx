"use client"

import * as React from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
  type Transition,
} from "motion/react"
import { CircleAlert, CircleCheck, X } from "lucide-react"

import { cn } from "@/lib/utils"

const SPRING: Transition = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 }
/** How much of each older toast peeks out behind the newest, in px. */
const PEEK = 10
/** How much smaller each older toast is while stacked. */
const SCALE_STEP = 0.05
/** Drag distance (px) or speed (px/s) that dismisses a toast. */
const SWIPE_DISTANCE = 80
const SWIPE_VELOCITY = 500

/* ----------------------------------------------------------------------------
 * Store: toast() can be called from anywhere, no provider needed.
 * --------------------------------------------------------------------------*/

export type ToastType = "default" | "success" | "error"

export type ToastOptions = {
  /** Pass an existing id to update that toast in place. */
  id?: string
  description?: React.ReactNode
  type?: ToastType
  /** ms before it closes itself. Infinity keeps it until dismissed. */
  duration?: number
  action?: { label: string; onClick: () => void }
  /** Send to the Toaster with this `id` instead of the default one. */
  toasterId?: string
}

export type ToastData = ToastOptions & { id: string; title: React.ReactNode }

let toasts: ToastData[] = []
let counter = 0
const listeners = new Set<() => void>()
const EMPTY: ToastData[] = []

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function add(title: React.ReactNode, options: ToastOptions = {}) {
  const id = options.id ?? `toast-${++counter}`
  const existing = toasts.find((t) => t.id === id)
  if (existing) {
    toasts = toasts.map((t) => (t.id === id ? { ...t, ...options, id, title } : t))
  } else {
    toasts = [{ ...options, id, title }, ...toasts]
  }
  emit()
  return id
}

/** Show a toast. Returns its id. */
export const toast = Object.assign(add, {
  success: (title: React.ReactNode, options?: ToastOptions) =>
    add(title, { ...options, type: "success" }),
  error: (title: React.ReactNode, options?: ToastOptions) =>
    add(title, { ...options, type: "error" }),
  /** Dismiss one toast, or all of them when called without an id. */
  dismiss: (id?: string) => {
    toasts = id ? toasts.filter((t) => t.id !== id) : []
    emit()
  },
})

/* ----------------------------------------------------------------------------
 * Toaster
 * --------------------------------------------------------------------------*/

const POSITIONS = {
  "bottom-right": "bottom-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
} as const

export type ToasterProps = {
  /** Only show toasts sent with this `toasterId`. Omit for the default Toaster. */
  id?: string
  position?: keyof typeof POSITIONS
  /** Default duration in ms for toasts that don't set one. */
  duration?: number
  /** How many toasts show in the stack; older ones wait hidden. */
  visibleToasts?: number
  /** Space between toasts when the stack fans out, in px. */
  gap?: number
  /** Alt + this key moves focus to the toasts. false disables it. */
  hotkey?: string | false
  label?: string
  className?: string
  toastClassName?: string
}

/**
 * Renders toasts sent with `toast()`. The newest sits in front and older ones
 * peek out behind it. Hover or focus fans the stack out; swipe sideways to
 * dismiss. Timers pause while the stack is hovered, focused, being dragged,
 * or the tab is hidden.
 */
export function Toaster({
  id,
  position = "bottom-right",
  duration = 4000,
  visibleToasts = 3,
  gap = 12,
  hotkey = "t",
  label = "Notifications",
  className,
  toastClassName,
}: ToasterProps) {
  const all = React.useSyncExternalStore(subscribe, () => toasts, () => EMPTY)
  const list = React.useMemo(() => all.filter((t) => t.toasterId === id), [all, id])
  const [heights, setHeights] = React.useState<Record<string, number>>({})
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)
  const listRef = React.useRef<HTMLOListElement>(null)
  const fromTop = position.startsWith("top")

  React.useEffect(() => {
    const update = () => setHidden(document.visibilityState === "hidden")
    update()
    document.addEventListener("visibilitychange", update)
    return () => document.removeEventListener("visibilitychange", update)
  }, [])

  React.useEffect(() => {
    if (!hotkey) return
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && event.code === `Key${hotkey.toUpperCase()}`) {
        event.preventDefault()
        listRef.current?.querySelector<HTMLElement>("li")?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [hotkey])

  React.useEffect(() => {
    if (list.length === 0) {
      setHovered(false)
      setFocused(false)
    }
  }, [list.length])

  const setHeight = React.useCallback((id: string, height: number) => {
    setHeights((h) => (h[id] === height ? h : { ...h, [id]: height }))
  }, [])

  const expanded = hovered || focused || dragging
  const paused = expanded || hidden
  const frontHeight = list[0] ? (heights[list[0].id] ?? 0) : 0
  const shown = list.slice(0, visibleToasts)
  const stackHeight = expanded
    ? shown.reduce((sum, t) => sum + (heights[t.id] ?? 0), 0) + gap * Math.max(0, shown.length - 1)
    : frontHeight + PEEK * Math.max(0, shown.length - 1)

  let offset = 0
  const offsets = list.map((t, index) => {
    const value = expanded ? offset : index * PEEK
    offset += (heights[t.id] ?? 0) + gap
    return value
  })

  return (
    <section
      aria-label={hotkey ? `${label} (Alt+${hotkey.toUpperCase()})` : label}
      className={cn("pointer-events-none fixed z-[100] w-[min(356px,calc(100vw-2rem))]", POSITIONS[position], className)}
    >
      <ol
        ref={listRef}
        aria-live="polite"
        aria-relevant="additions text"
        className="pointer-events-auto relative"
        style={{ height: stackHeight, transition: "height 200ms ease" }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
        }}
      >
        <AnimatePresence initial={false}>
          {list.map((t, index) => (
            <ToastItem
              key={t.id}
              toast={t}
              index={index}
              offset={offsets[index]}
              visible={index < visibleToasts}
              expanded={expanded}
              paused={paused}
              fromTop={fromTop}
              frontHeight={frontHeight}
              height={heights[t.id]}
              duration={t.duration ?? duration}
              onHeight={setHeight}
              onDragChange={setDragging}
              className={toastClassName}
            />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  )
}

const ICONS: Record<ToastType, React.ReactNode> = {
  default: null,
  success: <CircleCheck className="mt-px size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />,
  error: <CircleAlert className="mt-px size-4 shrink-0 text-destructive" />,
}

function ToastItem({
  toast: t,
  index,
  offset,
  visible,
  expanded,
  paused,
  fromTop,
  frontHeight,
  height,
  duration,
  onHeight,
  onDragChange,
  className,
}: {
  toast: ToastData
  index: number
  offset: number
  visible: boolean
  expanded: boolean
  paused: boolean
  fromTop: boolean
  frontHeight: number
  height: number | undefined
  duration: number
  onHeight: (id: string, height: number) => void
  onDragChange: (dragging: boolean) => void
  className?: string
}) {
  const reduceMotion = useReducedMotion()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const remaining = React.useRef(duration)
  const x = useMotionValue(0)
  const swipeOpacity = useTransform(x, [-240, 0, 240], [0, 1, 0])
  const stacked = !expanded && index > 0
  const front = index === 0
  const dismiss = React.useCallback(() => toast.dismiss(t.id), [t.id])

  // Measure the natural height so the stack can fan out exactly.
  React.useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return
    const update = () => onHeight(t.id, el.offsetHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [t.id, onHeight])

  // Auto-dismiss, with the remaining time kept across pauses.
  React.useEffect(() => {
    remaining.current = duration
  }, [duration, t.title, t.description])
  React.useEffect(() => {
    if (paused || !Number.isFinite(duration)) return
    const start = Date.now()
    const timer = setTimeout(dismiss, Math.max(0, remaining.current))
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - start
    }
  }, [paused, duration, dismiss, t.title, t.description])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    onDragChange(false)
    const far = Math.abs(info.offset.x) > SWIPE_DISTANCE
    const fast = Math.abs(info.velocity.x) > SWIPE_VELOCITY
    if (far || fast) {
      const direction = Math.sign(info.offset.x || info.velocity.x) || 1
      animate(x, direction * 420, reduceMotion ? { duration: 0 } : { duration: 0.2 }).then(dismiss)
    } else {
      animate(x, 0, SPRING)
    }
  }

  const sign = fromTop ? 1 : -1
  const transition = reduceMotion ? { duration: 0 } : SPRING

  return (
    <motion.li
      tabIndex={0}
      aria-label={typeof t.title === "string" ? t.title : undefined}
      data-type={t.type ?? "default"}
      data-front={front || undefined}
      className={cn(
        "absolute inset-x-0 overflow-hidden rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        fromTop ? "top-0" : "bottom-0",
        !visible && "pointer-events-none"
      )}
      style={{
        zIndex: 100 - index,
        transformOrigin: fromTop ? "bottom center" : "top center",
      }}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: sign * -24, scale: 1 }}
      animate={{
        opacity: visible ? 1 : 0,
        y: sign * offset,
        scale: stacked ? 1 - index * SCALE_STEP : 1,
        height: stacked ? frontHeight : (height ?? "auto"),
      }}
      exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.94, transition: { duration: 0.15 } }}
      transition={transition}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Delete") {
          e.preventDefault()
          const next = (e.currentTarget.nextElementSibling ?? e.currentTarget.previousElementSibling) as HTMLElement | null
          next?.focus()
          dismiss()
        }
      }}
    >
      <motion.div
        ref={contentRef}
        drag={expanded || front ? "x" : false}
        dragDirectionLock
        dragElastic={0.6}
        dragMomentum={false}
        onDragStart={() => onDragChange(true)}
        onDragEnd={onDragEnd}
        style={{ x, opacity: swipeOpacity, touchAction: "pan-y" }}
        className={cn(
          "relative flex cursor-grab gap-3 rounded-xl border bg-popover p-4 pr-10 text-sm text-popover-foreground shadow-lg active:cursor-grabbing",
          className
        )}
      >
        <motion.div
          className="flex min-w-0 flex-1 gap-3"
          animate={{ opacity: stacked ? 0 : 1 }}
          transition={{ duration: 0.15 }}
        >
          {ICONS[t.type ?? "default"]}
          <div className="min-w-0 flex-1" role={t.type === "error" ? "alert" : undefined}>
            <div className="font-medium">{t.title}</div>
            {t.description ? <div className="mt-0.5 text-muted-foreground">{t.description}</div> : null}
            {t.action ? (
              <button
                type="button"
                onClick={() => {
                  t.action?.onClick()
                  dismiss()
                }}
                className="mt-2 inline-flex h-7 cursor-pointer items-center rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {t.action.label}
              </button>
            ) : null}
          </div>
        </motion.div>
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={dismiss}
          tabIndex={stacked ? -1 : 0}
          className="absolute top-3 right-3 grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <X className="size-3.5" />
        </button>
      </motion.div>
    </motion.li>
  )
}
