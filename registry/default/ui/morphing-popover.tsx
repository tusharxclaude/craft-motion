"use client"

import * as React from "react"
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "motion/react"

import { cn } from "@/lib/utils"

const MORPH: Transition = { type: "spring", stiffness: 420, damping: 36, mass: 0.9 }
const TRIGGER_RADIUS = 10
const PANEL_RADIUS = 16

const FOCUSABLE =
  'input:not([disabled]),textarea:not([disabled]),select:not([disabled]),button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])'

type Ctx = {
  open: boolean
  setOpen: (open: boolean, returnFocus?: boolean) => void
  id: string
  triggerRef: React.RefObject<HTMLButtonElement | null>
  size: { width: number; height: number } | null
  setSize: (size: { width: number; height: number }) => void
  transition: Transition
}

const MorphingPopoverContext = React.createContext<Ctx | null>(null)

/** Read the popover's state from inside it, e.g. to close it after submit. */
export function useMorphingPopover() {
  const ctx = React.useContext(MorphingPopoverContext)
  if (!ctx) throw new Error("useMorphingPopover must be used inside <MorphingPopover>")
  return { open: ctx.open, close: () => ctx.setOpen(false, true) }
}

export type MorphingPopoverProps = React.ComponentPropsWithoutRef<"div"> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  transition?: Transition
}

/**
 * A trigger that grows into its own panel and folds back into the trigger on
 * close, via a shared layout animation. Focus moves into the panel on open
 * and back to the trigger on Escape or close. Outside clicks close it.
 */
export function MorphingPopover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  transition = MORPH,
  className,
  children,
  ...props
}: MorphingPopoverProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const id = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const returnFocus = React.useRef(false)
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null)
  const reduceMotion = useReducedMotion()

  const setOpen = React.useCallback(
    (next: boolean, focusTrigger = false) => {
      returnFocus.current = !next && focusTrigger
      setUncontrolled(next)
      onOpenChange?.(next)
    },
    [onOpenChange]
  )

  // The trigger remounts on close; focus it once it is back.
  React.useEffect(() => {
    if (!open && returnFocus.current) {
      returnFocus.current = false
      triggerRef.current?.focus()
    }
  }, [open])

  return (
    <MorphingPopoverContext.Provider
      value={{
        open,
        setOpen,
        id,
        triggerRef,
        size,
        setSize,
        transition: reduceMotion ? { duration: 0 } : transition,
      }}
    >
      <div className={cn("relative inline-block", className)} {...props}>
        {children}
      </div>
    </MorphingPopoverContext.Provider>
  )
}

export type MorphingPopoverTriggerProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: React.ReactNode
}

export function MorphingPopoverTrigger({
  children,
  className,
  style,
  onClick,
  ...props
}: MorphingPopoverTriggerProps) {
  const ctx = React.useContext(MorphingPopoverContext)!
  const { open, setOpen, id, triggerRef, size, setSize, transition } = ctx

  React.useLayoutEffect(() => {
    const el = triggerRef.current
    if (!el || open) return
    const update = () => setSize({ width: el.offsetWidth, height: el.offsetHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [open, setSize, triggerRef])

  if (open) {
    // Hold the trigger's space so the page doesn't move while the panel is out.
    return <span aria-hidden className="inline-block align-middle" style={size ?? undefined} />
  }

  return (
    <motion.button
      ref={triggerRef}
      type="button"
      layoutId={`${id}-surface`}
      aria-haspopup="dialog"
      aria-expanded={false}
      aria-controls={`${id}-panel`}
      transition={transition}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) setOpen(true)
      }}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center gap-2 border bg-background px-3.5 text-sm font-medium shadow-xs outline-none align-middle",
        "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      // Radius lives in style so Motion can correct it while scaling.
      style={{ borderRadius: TRIGGER_RADIUS, ...style }}
      {...props}
    >
      <motion.span
        layout="position"
        className="inline-flex items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18, delay: 0.08 }}
      >
        {children}
      </motion.span>
    </motion.button>
  )
}

export type MorphingPopoverContentProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children: React.ReactNode
  /** Which edge of the trigger the panel stays pinned to. */
  align?: "start" | "end"
  /** Grow downward from the trigger's top, or upward from its bottom. */
  side?: "bottom" | "top"
}

export function MorphingPopoverContent({
  children,
  align = "start",
  side = "bottom",
  className,
  style,
  onKeyDown,
  ...props
}: MorphingPopoverContentProps) {
  const ctx = React.useContext(MorphingPopoverContext)!
  const { open, setOpen, id, transition } = ctx
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    const panel = ref.current
    const target =
      panel?.querySelector<HTMLElement>("[autofocus],[data-autofocus]") ??
      panel?.querySelector<HTMLElement>(FOCUSABLE) ??
      panel
    target?.focus({ preventScroll: true })

    const onPointerDown = (event: PointerEvent) => {
      if (!panel?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open, setOpen])

  if (!open) return null

  return (
    <motion.div
      ref={ref}
      id={`${id}-panel`}
      role="dialog"
      tabIndex={-1}
      layoutId={`${id}-surface`}
      transition={transition}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === "Escape") {
          event.stopPropagation()
          setOpen(false, true)
        }
      }}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null
        if (next && !event.currentTarget.contains(next)) setOpen(false)
      }}
      className={cn(
        "absolute z-50 overflow-hidden border bg-popover text-popover-foreground shadow-lg outline-none",
        side === "bottom" ? "top-0" : "bottom-0",
        align === "start" ? "left-0" : "right-0",
        className
      )}
      style={{ borderRadius: PANEL_RADIUS, ...style }}
      {...props}
    >
      <motion.div
        layout="position"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, delay: 0.1 }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

/** A button that closes the popover and returns focus to the trigger. */
export function MorphingPopoverClose({
  className,
  onClick,
  ...props
}: React.ComponentPropsWithoutRef<"button">) {
  const ctx = React.useContext(MorphingPopoverContext)!
  return (
    <button
      type="button"
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) ctx.setOpen(false, true)
      }}
      className={cn("cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}
      {...props}
    />
  )
}
