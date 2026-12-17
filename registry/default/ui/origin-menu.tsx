"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react"

import { cn } from "@/lib/utils"

type Side = "top" | "bottom"
type Align = "start" | "center" | "end"

type MenuContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  rootRef: React.RefObject<HTMLSpanElement | null>
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentId: string
  triggerId: string
}

const MenuContext = React.createContext<MenuContextValue | null>(null)

function useMenu() {
  const ctx = React.useContext(MenuContext)
  if (!ctx) throw new Error("OriginMenu parts must be used inside <OriginMenu>.")
  return ctx
}

export type OriginMenuProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
  className?: string
}

/**
 * A dropdown menu that grows out of the exact point of the trigger that
 * opened it: the content's transform-origin is the trigger's centre,
 * measured in the content's own coordinates. Self-contained (no Radix or
 * Base UI), with menu keyboard support.
 */
export function OriginMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: OriginMenuProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const rootRef = React.useRef<HTMLSpanElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()

  const setOpen = React.useCallback(
    (next: boolean) => {
      setUncontrolled(next)
      onOpenChange?.(next)
    },
    [onOpenChange]
  )

  // Close on outside press.
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, setOpen])

  return (
    <MenuContext.Provider
      value={{
        open,
        setOpen,
        rootRef,
        triggerRef,
        contentId: `${id}-content`,
        triggerId: `${id}-trigger`,
      }}
    >
      <span ref={rootRef} className={cn("relative inline-flex", className)}>
        {children}
      </span>
    </MenuContext.Provider>
  )
}

export function OriginMenuTrigger({
  className,
  onClick,
  onKeyDown,
  ...props
}: React.ComponentPropsWithoutRef<"button">) {
  const { open, setOpen, triggerRef, contentId, triggerId } = useMenu()
  return (
    <button
      ref={triggerRef}
      id={triggerId}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      data-state={open ? "open" : "closed"}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium outline-none",
        "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted",
        className
      )}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) setOpen(!open)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault()
          setOpen(true)
        }
      }}
      {...props}
    />
  )
}

export type OriginMenuContentProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationEnd"
> & {
  side?: Side
  align?: Align
  /** Gap between trigger and menu, in px. */
  sideOffset?: number
  /** Flip to the other side when there isn't room in the viewport. */
  avoidCollisions?: boolean
}

const listVariants: Variants = {
  open: { transition: { staggerChildren: 0.025, delayChildren: 0.04 } },
  closed: {},
}

const itemVariants: Variants = {
  open: { opacity: 1, y: 0 },
  closed: { opacity: 0, y: -4 },
}

export function OriginMenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  avoidCollisions = true,
  className,
  children,
  onKeyDown,
  ...props
}: OriginMenuContentProps) {
  const { open, setOpen, triggerRef, contentId, triggerId } = useMenu()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  // Position the menu and aim its transform-origin at the trigger before paint.
  // offset* values ignore transforms, so the in-flight scale doesn't skew them.
  React.useLayoutEffect(() => {
    if (!open) return
    const content = contentRef.current
    const trigger = triggerRef.current
    if (!content || !trigger) return

    const tw = trigger.offsetWidth
    const th = trigger.offsetHeight
    const tx = trigger.offsetLeft
    const ty = trigger.offsetTop
    const cw = content.offsetWidth
    const ch = content.offsetHeight

    let placed: Side = side
    if (avoidCollisions) {
      const r = trigger.getBoundingClientRect()
      const below = window.innerHeight - r.bottom
      const above = r.top
      if (side === "bottom" && below < ch + sideOffset && above > below) placed = "top"
      if (side === "top" && above < ch + sideOffset && below > above) placed = "bottom"
    }

    const left = align === "start" ? tx : align === "end" ? tx + tw - cw : tx + tw / 2 - cw / 2
    const top = placed === "bottom" ? ty + th + sideOffset : ty - ch - sideOffset

    const originX = tx + tw / 2 - left
    const originY = ty + th / 2 - top

    content.style.left = `${left}px`
    content.style.top = `${top}px`
    content.style.transformOrigin = `${originX}px ${originY}px`
    content.dataset.side = placed

    // Focus the first item once positioned.
    content.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus()
  }, [open, side, align, sideOffset, avoidCollisions, triggerRef])

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    const items = Array.from(
      contentRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"])'
      ) ?? []
    )
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.preventDefault()
      close(true)
    } else if (e.key === "Tab") {
      close(false)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      items[(i + 1) % items.length]?.focus()
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      items[(i - 1 + items.length) % items.length]?.focus()
    } else if (e.key === "Home") {
      e.preventDefault()
      items[0]?.focus()
    } else if (e.key === "End") {
      e.preventDefault()
      items[items.length - 1]?.focus()
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={contentRef}
          id={contentId}
          role="menu"
          aria-labelledby={triggerId}
          tabIndex={-1}
          className={cn(
            "absolute z-50 min-w-44 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg outline-none",
            className
          )}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          transition={
            reduceMotion
              ? { duration: 0.1 }
              : {
                  scale: { type: "spring", stiffness: 520, damping: 34 },
                  opacity: { duration: 0.12 },
                }
          }
          onKeyDown={handleKeyDown}
          {...props}
        >
          <motion.div
            variants={reduceMotion ? undefined : listVariants}
            initial="closed"
            animate="open"
            className="flex flex-col"
          >
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export type OriginMenuItemProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onSelect" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationEnd"
> & {
  onSelect?: () => void
  disabled?: boolean
  /** Keep the menu open after selecting. */
  keepOpen?: boolean
  variant?: "default" | "destructive"
}

export function OriginMenuItem({
  onSelect,
  disabled,
  keepOpen,
  variant = "default",
  className,
  onClick,
  onKeyDown,
  ...props
}: OriginMenuItemProps) {
  const { setOpen, triggerRef } = useMenu()
  const activate = () => {
    if (disabled) return
    onSelect?.()
    if (!keepOpen) {
      setOpen(false)
      triggerRef.current?.focus()
    }
  }
  return (
    <motion.div
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      variants={itemVariants}
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none",
        "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        variant === "destructive" &&
          "text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive",
        className
      )}
      onClick={(e) => {
        onClick?.(e)
        activate()
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          activate()
        }
      }}
      onPointerMove={(e) => {
        if (!disabled) (e.currentTarget as HTMLElement).focus()
      }}
      {...props}
    />
  )
}

export function OriginMenuSeparator({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return <div role="separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

export function OriginMenuLabel({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}
