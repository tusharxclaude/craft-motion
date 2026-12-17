"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"

import { cn } from "@/lib/utils"

export type PillTabItem = {
  value: string
  label: React.ReactNode
  /** id of the panel this tab controls, for aria-controls. */
  panelId?: string
  disabled?: boolean
}

export type PillTabsProps = Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onChange" | "defaultValue"
> & {
  items: PillTabItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Classes for the sliding highlight. */
  pillClassName?: string
  /** Classes for each tab button. */
  tabClassName?: string
  transition?: Transition
}

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
}

/**
 * A tab list where a highlight pill glides behind the labels to the selected
 * tab, using a shared layout animation. Roving tabindex and arrow-key support
 * follow the WAI-ARIA tabs pattern.
 */
export function PillTabs({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  pillClassName,
  tabClassName,
  transition = DEFAULT_TRANSITION,
  ...props
}: PillTabsProps) {
  const [uncontrolled, setUncontrolled] = React.useState(
    defaultValue ?? items[0]?.value
  )
  const value = valueProp ?? uncontrolled
  const id = React.useId()
  const reduceMotion = useReducedMotion()
  const refs = React.useRef<Map<string, HTMLButtonElement>>(new Map())

  const select = (next: string) => {
    setUncontrolled(next)
    onValueChange?.(next)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const enabled = items.filter((i) => !i.disabled)
    const index = enabled.findIndex((i) => i.value === value)
    let next: PillTabItem | undefined
    if (event.key === "ArrowRight") next = enabled[(index + 1) % enabled.length]
    else if (event.key === "ArrowLeft")
      next = enabled[(index - 1 + enabled.length) % enabled.length]
    else if (event.key === "Home") next = enabled[0]
    else if (event.key === "End") next = enabled[enabled.length - 1]
    if (!next) return
    event.preventDefault()
    select(next.value)
    refs.current.get(next.value)?.focus()
  }

  return (
    <div
      role="tablist"
      className={cn(
        "relative inline-flex items-center gap-1 rounded-full bg-muted p-1",
        className
      )}
      onKeyDown={onKeyDown}
      {...props}
    >
      {items.map((item) => {
        const selected = item.value === value
        return (
          <button
            key={item.value}
            ref={(el) => {
              if (el) refs.current.set(item.value, el)
              else refs.current.delete(item.value)
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${item.value}`}
            aria-selected={selected}
            aria-controls={item.panelId}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            data-state={selected ? "active" : "inactive"}
            onClick={() => select(item.value)}
            className={cn(
              "relative h-8 cursor-pointer rounded-full px-3.5 text-sm font-medium outline-none transition-colors duration-200",
              "focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
              selected
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
              tabClassName
            )}
          >
            {selected ? (
              <motion.span
                layoutId={`${id}-pill`}
                aria-hidden
                className={cn(
                  "absolute inset-0 bg-background shadow-sm dark:bg-input/60",
                  pillClassName
                )}
                // Set radius in style so Motion corrects it during the scale animation.
                style={{ borderRadius: 9999 }}
                transition={reduceMotion ? { duration: 0 } : transition}
              />
            ) : null}
            <span className="relative z-10">{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
