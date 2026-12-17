"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Search, X } from "lucide-react"

import { cn } from "@/lib/utils"

export type SearchExpandProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onSubmit" | "size"
> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (value: string) => void
  /** Width when open, in px. */
  expandedWidth?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Collapse when focus leaves and the field is empty. */
  collapseOnBlur?: boolean
  /** Classes for the outer form. */
  wrapperClassName?: string
}

const SIZE = 40

/**
 * A search icon button that widens into a full search field. Escape clears
 * and collapses; losing focus while empty collapses.
 */
export function SearchExpand({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  expandedWidth = 260,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  collapseOnBlur = true,
  placeholder = "Search…",
  className,
  wrapperClassName,
  "aria-label": ariaLabel = "Search",
  ...props
}: SearchExpandProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolledValue
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  const inputRef = React.useRef<HTMLInputElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const formRef = React.useRef<HTMLFormElement>(null)
  const reduceMotion = useReducedMotion()

  const setOpen = (next: boolean) => {
    setUncontrolledOpen(next)
    onOpenChange?.(next)
  }
  const setValue = (next: string) => {
    setUncontrolledValue(next)
    onValueChange?.(next)
  }

  const expand = () => {
    setOpen(true)
    // Focus in the same tick as the click, so the first keystroke lands in the
    // field while it is still widening.
    inputRef.current?.focus()
  }

  const collapse = (refocus: boolean) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 36 }

  return (
    <motion.form
      ref={formRef}
      role="search"
      initial={false}
      animate={{ width: open ? expandedWidth : SIZE }}
      transition={spring}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.(value)
      }}
      onBlur={(e) => {
        if (!collapseOnBlur || value) return
        if (formRef.current?.contains(e.relatedTarget as Node)) return
        setOpen(false)
      }}
      className={cn(
        "relative flex h-10 items-center overflow-hidden rounded-full border bg-background shadow-xs",
        "focus-within:ring-3 focus-within:ring-ring/50",
        wrapperClassName
      )}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Focus search" : ariaLabel}
        aria-expanded={open}
        onClick={() => (open ? inputRef.current?.focus() : expand())}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground"
      >
        <motion.span
          animate={reduceMotion ? undefined : { scale: open ? 0.9 : 1 }}
          transition={spring}
          className="grid place-items-center"
        >
          <Search className="size-4" />
        </motion.span>
      </button>
      <motion.input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            setValue("")
            collapse(true)
          }
        }}
        placeholder={placeholder}
        aria-label={ariaLabel}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        initial={false}
        animate={{ opacity: open ? 1 : 0, x: open || reduceMotion ? 0 : -8 }}
        transition={{ duration: 0.18, delay: open ? 0.06 : 0 }}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent pr-2 text-sm outline-none placeholder:text-muted-foreground",
          "[&::-webkit-search-cancel-button]:hidden",
          className
        )}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.input>)}
      />
      <AnimatePresence>
        {open && value ? (
          <motion.button
            type="button"
            aria-label="Clear search"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.12 }}
            onClick={() => {
              setValue("")
              inputRef.current?.focus()
            }}
            className="mr-2 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted"
          >
            <X className="size-3.5" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </motion.form>
  )
}
