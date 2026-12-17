"use client"

import * as React from "react"
import {
  ArrowRight,
  Camera,
  Copy as CopyIcon,
  FileText,
  MessageSquare,
  Mic,
  MoreHorizontal,
  Pencil,
  Share,
  Trash2,
} from "lucide-react"

import { BorderBeam } from "@/registry/default/ui/border-beam"
import { BotAvatar, type BotState } from "@/registry/default/ui/bot-avatar"
import { CopyButton } from "@/registry/default/ui/copy-button"
import { GooeyMerge } from "@/registry/default/ui/gooey-merge"
import { HoldToConfirm } from "@/registry/default/ui/hold-to-confirm"
import { LiquidHeart } from "@/registry/default/ui/liquid-heart"
import { MagneticButton } from "@/registry/default/ui/magnetic-button"
import {
  MorphingPopover,
  MorphingPopoverClose,
  MorphingPopoverContent,
  MorphingPopoverTrigger,
} from "@/registry/default/ui/morphing-popover"
import { NumberFlow } from "@/registry/default/ui/number-flow"
import {
  OriginMenu,
  OriginMenuContent,
  OriginMenuItem,
  OriginMenuLabel,
  OriginMenuSeparator,
  OriginMenuTrigger,
} from "@/registry/default/ui/origin-menu"
import { PillTabs } from "@/registry/default/ui/pill-tabs"
import { ProgressButton } from "@/registry/default/ui/progress-button"
import { SearchExpand } from "@/registry/default/ui/search-expand"
import { SkeletonHandoff, SkeletonLine } from "@/registry/default/ui/skeleton-handoff"
import { Toaster, toast } from "@/registry/default/ui/stacked-toasts"
import { TextMorph } from "@/registry/default/ui/text-morph"
import { ToggleSquash } from "@/registry/default/ui/toggle-squash"
import { VelocityTilt } from "@/registry/default/ui/velocity-tilt"

/* ----------------------------------------------------------------------------
 * Controls
 * --------------------------------------------------------------------------*/

type Base = { key: string; label: string }
export type Control =
  | (Base & { type: "boolean"; default: boolean })
  | (Base & { type: "select"; options: readonly string[]; default: string })
  | (Base & { type: "number"; min: number; max: number; step: number; default: number })
  | (Base & { type: "text"; default: string })
  | (Base & { type: "color"; default: string })

export type Values = Record<string, string | number | boolean>

export type Playground = {
  controls: Control[]
  render: (v: Values) => React.ReactNode
  /** The JSX a user would write for the current values. */
  code: (v: Values) => string
  /** Remount the preview when values change (for default*-style props). */
  remount?: boolean
}

export const defaults = (controls: Control[]): Values =>
  Object.fromEntries(controls.map((c) => [c.key, c.default]))

/* ----------------------------------------------------------------------------
 * Code generation
 * --------------------------------------------------------------------------*/

type PropValue = string | number | boolean | undefined | { raw: string }

const raw = (code: string) => ({ raw: code })

function attrs(props: Record<string, PropValue>) {
  return Object.entries(props)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => {
      if (v === true) return k
      if (v === false) return `${k}={false}`
      if (typeof v === "string") return `${k}="${v}"`
      if (typeof v === "number") return `${k}={${v}}`
      return `${k}={${(v as { raw: string }).raw}}`
    })
}

/** Render a JSX tag, putting props on their own lines when there are many. */
function jsx(tag: string, props: Record<string, PropValue>, children?: string) {
  const a = attrs(props)
  const open = a.length > 2 ? `<${tag}\n  ${a.join("\n  ")}\n` : `<${tag}${a.length ? " " + a.join(" ") : ""}`
  if (children === undefined) return `${open}${a.length > 2 ? "" : " "}/>`
  const body = children.includes("\n") ? `\n${indent(children)}\n` : children
  return `${open}>${body}</${tag}>`
}

const indent = (s: string) => s.split("\n").map((l) => `  ${l}`).join("\n")

/** Only props that differ from the control's default. */
function changed(v: Values, controls: Control[], keys: string[]) {
  const out: Record<string, PropValue> = {}
  for (const key of keys) {
    const c = controls.find((x) => x.key === key)
    if (c && v[key] !== c.default) out[key] = v[key]
  }
  return out
}

const spring = (v: Values, d: { stiffness: number; damping: number }) =>
  v.stiffness !== d.stiffness || v.damping !== d.damping
    ? raw(`{ type: "spring", stiffness: ${v.stiffness}, damping: ${v.damping} }`)
    : undefined

const springControls = (stiffness: number, damping: number): Control[] => [
  { type: "number", key: "stiffness", label: "Spring stiffness", min: 50, max: 900, step: 10, default: stiffness },
  { type: "number", key: "damping", label: "Spring damping", min: 5, max: 80, step: 1, default: damping },
]

const list = (s: unknown) =>
  String(s)
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/* ----------------------------------------------------------------------------
 * Small stateful previews
 * --------------------------------------------------------------------------*/

function TiltDeck({ maxTilt, maxVelocity, drag, swipe }: { maxTilt: number; maxVelocity: number; drag: "x" | true; swipe: boolean }) {
  const [gone, setGone] = React.useState(false)
  return (
    <div className="relative h-52 w-40">
      {gone ? (
        <button
          type="button"
          onClick={() => setGone(false)}
          className="absolute inset-0 grid cursor-pointer place-items-center rounded-2xl border border-dashed text-sm text-muted-foreground"
        >
          Bring it back
        </button>
      ) : (
        <VelocityTilt
          maxTilt={maxTilt}
          maxVelocity={maxVelocity}
          drag={drag}
          onSwipe={swipe ? () => setGone(true) : undefined}
          className="grid size-full place-items-center rounded-2xl border bg-card text-lg font-medium shadow-md"
        >
          Drag me
        </VelocityTilt>
      )}
    </div>
  )
}

function MorphButton({ words, stiffness, damping }: { words: string[]; stiffness: number; damping: number }) {
  const [i, setI] = React.useState(0)
  const word = words[i % Math.max(1, words.length)] ?? ""
  return (
    <button
      type="button"
      onClick={() => setI((n) => n + 1)}
      className="inline-flex h-11 cursor-pointer items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <TextMorph transition={{ type: "spring", stiffness, damping }}>{word}</TextMorph>
    </button>
  )
}

function NumberPlay({ value, style, size }: { value: number; style: string; size: string }) {
  const format: Intl.NumberFormatOptions =
    style === "currency"
      ? { style: "currency", currency: "USD" }
      : style === "percent"
        ? { style: "percent", maximumFractionDigits: 1 }
        : style === "compact"
          ? { notation: "compact", maximumFractionDigits: 1 }
          : {}
  const shown = style === "percent" ? value / 10000 : value
  return <NumberFlow value={shown} format={format} className={size === "large" ? "text-6xl font-semibold tracking-tight" : "text-3xl font-semibold"} />
}

const numberFormatCode = (style: unknown) =>
  style === "currency"
    ? raw(`{ style: "currency", currency: "USD" }`)
    : style === "percent"
      ? raw(`{ style: "percent", maximumFractionDigits: 1 }`)
      : style === "compact"
        ? raw(`{ notation: "compact", maximumFractionDigits: 1 }`)
        : undefined

/* ----------------------------------------------------------------------------
 * Playgrounds
 * --------------------------------------------------------------------------*/

const heartColors = { rose: "fill-rose-500", sky: "fill-sky-500", emerald: "fill-emerald-500", amber: "fill-amber-500" } as const

const toggleControls: Control[] = [
  { type: "select", key: "size", label: "Size", options: ["sm", "md", "lg"], default: "md" },
  { type: "boolean", key: "defaultChecked", label: "Starts on", default: false },
]
const holdControls: Control[] = [
  { type: "text", key: "children", label: "Label", default: "Hold to delete" },
  { type: "text", key: "holdingLabel", label: "Holding label", default: "Keep holding…" },
  { type: "text", key: "confirmedLabel", label: "Confirmed label", default: "Done" },
  { type: "number", key: "duration", label: "Hold duration (ms)", min: 300, max: 3000, step: 100, default: 1200 },
  { type: "number", key: "resetAfter", label: "Reset after (ms)", min: 500, max: 5000, step: 100, default: 1600 },
  { type: "select", key: "variant", label: "Variant", options: ["destructive", "default"], default: "destructive" },
]
const magneticControls: Control[] = [
  { type: "text", key: "children", label: "Label", default: "Get started" },
  { type: "number", key: "strength", label: "Strength", min: 0, max: 1, step: 0.05, default: 0.35 },
  { type: "number", key: "radius", label: "Radius (px)", min: 20, max: 240, step: 5, default: 80 },
  { type: "number", key: "parallax", label: "Label parallax", min: 0, max: 1, step: 0.05, default: 0.35 },
]
const pillControls: Control[] = [
  { type: "text", key: "tabs", label: "Tabs (comma-separated)", default: "Overview, Activity, Settings, Billing" },
  ...springControls(420, 34),
]
const skeletonControls: Control[] = [
  { type: "boolean", key: "loading", label: "Loading", default: true },
  { type: "number", key: "duration", label: "Crossfade (s)", min: 0.1, max: 1.5, step: 0.05, default: 0.35 },
]
const progressControls: Control[] = [
  { type: "text", key: "children", label: "Label", default: "Save changes" },
  { type: "select", key: "variant", label: "Variant", options: ["spinner", "bar"], default: "spinner" },
  { type: "select", key: "size", label: "Size", options: ["sm", "md", "lg"], default: "md" },
  { type: "number", key: "resultDuration", label: "Result shown (ms)", min: 400, max: 4000, step: 100, default: 1400 },
  { type: "number", key: "work", label: "Simulated work (ms)", min: 300, max: 4000, step: 100, default: 1500 },
  { type: "select", key: "outcome", label: "Promise", options: ["resolves", "rejects"], default: "resolves" },
]
const menuControls: Control[] = [
  { type: "select", key: "side", label: "Side", options: ["bottom", "top"], default: "bottom" },
  { type: "select", key: "align", label: "Align", options: ["start", "center", "end"], default: "start" },
  { type: "number", key: "sideOffset", label: "Side offset (px)", min: 0, max: 24, step: 1, default: 6 },
  { type: "boolean", key: "avoidCollisions", label: "Avoid collisions", default: true },
]
const searchControls: Control[] = [
  { type: "text", key: "placeholder", label: "Placeholder", default: "Search…" },
  { type: "number", key: "expandedWidth", label: "Expanded width (px)", min: 140, max: 420, step: 10, default: 260 },
  { type: "boolean", key: "collapseOnBlur", label: "Collapse on blur", default: true },
]
const tiltControls: Control[] = [
  { type: "number", key: "maxTilt", label: "Max tilt (°)", min: 0, max: 40, step: 1, default: 16 },
  { type: "number", key: "maxVelocity", label: "Velocity for max tilt (px/s)", min: 200, max: 4000, step: 100, default: 1800 },
  { type: "select", key: "drag", label: "Drag", options: ["x", "both axes"], default: "x" },
  { type: "boolean", key: "swipe", label: "Swipe to dismiss", default: true },
]
const heartControls: Control[] = [
  { type: "number", key: "size", label: "Size (px)", min: 16, max: 72, step: 4, default: 24 },
  { type: "select", key: "color", label: "Liquid colour", options: Object.keys(heartColors), default: "rose" },
  { type: "boolean", key: "showCount", label: "Show count", default: true },
  { type: "boolean", key: "defaultLiked", label: "Starts liked", default: false },
]
const copyControls: Control[] = [
  { type: "text", key: "value", label: "Text to copy", default: "npm install motion" },
  { type: "text", key: "label", label: "Label", default: "Copy" },
  { type: "text", key: "copiedLabel", label: "Copied label", default: "Copied" },
  { type: "select", key: "size", label: "Size", options: ["sm", "md", "lg"], default: "md" },
  { type: "boolean", key: "iconOnly", label: "Icon only", default: false },
  { type: "number", key: "resetAfter", label: "Reset after (ms)", min: 500, max: 4000, step: 100, default: 1500 },
]
const numberControls: Control[] = [
  { type: "number", key: "value", label: "Value", min: 0, max: 99999, step: 1, default: 1284 },
  { type: "select", key: "style", label: "Format", options: ["plain", "currency", "percent", "compact"], default: "currency" },
  { type: "text", key: "prefix", label: "Prefix", default: "" },
  { type: "text", key: "suffix", label: "Suffix", default: "" },
  { type: "select", key: "display", label: "Display size", options: ["large", "medium"], default: "large" },
]
const toastControls: Control[] = [
  { type: "select", key: "position", label: "Position", options: ["bottom-right", "bottom-left", "bottom-center", "top-right", "top-left", "top-center"], default: "bottom-right" },
  { type: "number", key: "visibleToasts", label: "Visible toasts", min: 1, max: 6, step: 1, default: 3 },
  { type: "number", key: "duration", label: "Duration (ms)", min: 1000, max: 12000, step: 500, default: 4000 },
  { type: "number", key: "gap", label: "Gap when fanned (px)", min: 0, max: 32, step: 1, default: 12 },
  { type: "select", key: "type", label: "Toast type", options: ["default", "success", "error"], default: "default" },
  { type: "text", key: "title", label: "Title", default: "Changes saved" },
  { type: "text", key: "description", label: "Description", default: "Your profile is up to date." },
]
const morphControls: Control[] = [
  { type: "text", key: "words", label: "Labels (comma-separated)", default: "Continue, Confirm, Confirmed" },
  ...springControls(380, 32),
]
const popoverControls: Control[] = [
  { type: "text", key: "label", label: "Trigger label", default: "Feedback" },
  { type: "select", key: "side", label: "Grow", options: ["bottom", "top"], default: "bottom" },
  { type: "select", key: "align", label: "Pinned edge", options: ["start", "end"], default: "start" },
  ...springControls(420, 36),
]
const beamControls: Control[] = [
  { type: "number", key: "size", label: "Light length (px)", min: 16, max: 240, step: 4, default: 72 },
  { type: "number", key: "duration", label: "Seconds per lap", min: 1, max: 16, step: 0.5, default: 6 },
  { type: "number", key: "borderWidth", label: "Border width (px)", min: 1, max: 4, step: 1, default: 1 },
  { type: "color", key: "colorFrom", label: "Colour from", default: "#38bdf8" },
  { type: "color", key: "colorTo", label: "Colour to", default: "#a78bfa" },
  { type: "boolean", key: "reverse", label: "Reverse", default: false },
  { type: "select", key: "target", label: "Preview on", options: ["card", "input"], default: "card" },
]
const gooeyControls: Control[] = [
  { type: "select", key: "direction", label: "Direction", options: ["up", "down", "left", "right"], default: "right" },
  { type: "number", key: "size", label: "Blob size (px)", min: 32, max: 80, step: 2, default: 48 },
  { type: "number", key: "spacing", label: "Spacing (px)", min: 0, max: 32, step: 1, default: 12 },
  { type: "number", key: "actions", label: "Actions", min: 1, max: 3, step: 1, default: 3 },
  { type: "text", key: "label", label: "Toggle label", default: "Attach" },
]
const botControls: Control[] = [
  { type: "select", key: "state", label: "State", options: ["idle", "listening", "talking"], default: "idle" },
  { type: "number", key: "size", label: "Size (px)", min: 24, max: 160, step: 4, default: 96 },
  { type: "text", key: "label", label: "Accessible label", default: "AI assistant" },
]

const ACTIONS = [
  { label: "Photo", icon: <Camera />, code: "<Camera />" },
  { label: "Voice note", icon: <Mic />, code: "<Mic />" },
  { label: "Document", icon: <FileText />, code: "<FileText />" },
]

export const playgrounds: Record<string, Playground> = {
  "toggle-squash": {
    controls: toggleControls,
    remount: true,
    render: (v) => <ToggleSquash size={v.size as "sm"} defaultChecked={v.defaultChecked as boolean} aria-label="Demo switch" />,
    code: (v) =>
      jsx("ToggleSquash", { checked: raw("enabled"), onCheckedChange: raw("setEnabled"), ...changed(v, toggleControls, ["size"]), "aria-label": "Wi-Fi" }),
  },
  "hold-to-confirm": {
    controls: holdControls,
    render: (v) => (
      <HoldToConfirm
        onConfirm={() => {}}
        duration={v.duration as number}
        resetAfter={v.resetAfter as number}
        variant={v.variant as "default"}
        holdingLabel={v.holdingLabel as string}
        confirmedLabel={v.confirmedLabel as string}
      >
        {v.children as string}
      </HoldToConfirm>
    ),
    code: (v) =>
      jsx(
        "HoldToConfirm",
        { onConfirm: raw("deleteProject"), ...changed(v, holdControls, ["holdingLabel", "confirmedLabel", "duration", "resetAfter", "variant"]), holdingLabel: v.holdingLabel as string },
        v.children as string
      ),
  },
  "magnetic-button": {
    controls: magneticControls,
    render: (v) => (
      <MagneticButton strength={v.strength as number} radius={v.radius as number} parallax={v.parallax as number}>
        {v.children as string} <ArrowRight className="size-4" />
      </MagneticButton>
    ),
    code: (v) =>
      jsx("MagneticButton", { onClick: raw("start"), ...changed(v, magneticControls, ["strength", "radius", "parallax"]) }, `${v.children} <ArrowRight className="size-4" />`),
  },
  "pill-tabs": {
    controls: pillControls,
    remount: true,
    render: (v) => {
      const tabs = list(v.tabs)
      return (
        <PillTabs
          aria-label="Sections"
          items={tabs.map((t) => ({ value: t.toLowerCase(), label: t }))}
          transition={{ type: "spring", stiffness: v.stiffness as number, damping: v.damping as number }}
        />
      )
    },
    code: (v) =>
      `const items = [\n${list(v.tabs).map((t) => `  { value: "${t.toLowerCase()}", label: "${t}" },`).join("\n")}\n]\n\n` +
      jsx("PillTabs", { items: raw("items"), value: raw("tab"), onValueChange: raw("setTab"), transition: spring(v, { stiffness: 420, damping: 34 }), "aria-label": "Sections" }),
  },
  "skeleton-handoff": {
    controls: skeletonControls,
    render: (v) => (
      <SkeletonHandoff
        loading={v.loading as boolean}
        duration={v.duration as number}
        className="w-72 rounded-xl border bg-background p-4"
        skeleton={
          <div className="flex gap-3">
            <span className="size-10 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="flex-1">
              <SkeletonLine className="text-sm" width="45%" />
              <SkeletonLine className="text-sm" width="90%" />
            </div>
          </div>
        }
      >
        <div className="flex gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-medium text-primary-foreground">AL</span>
          <div className="flex-1 text-sm">
            <p className="font-medium">Ada Lovelace</p>
            <p className="text-muted-foreground">Shipped two notes.</p>
          </div>
        </div>
      </SkeletonHandoff>
    ),
    code: (v) =>
      jsx(
        "SkeletonHandoff",
        { loading: raw("isLoading"), ...changed(v, skeletonControls, ["duration"]), skeleton: raw(`<SkeletonLine width="60%" />`) },
        "<Profile user={user} />"
      ),
  },
  "progress-button": {
    controls: progressControls,
    render: (v) => (
      <ProgressButton
        variant={v.variant as "bar"}
        size={v.size as "md"}
        resultDuration={v.resultDuration as number}
        onClick={() => wait(v.work as number).then(() => (v.outcome === "rejects" ? Promise.reject(new Error("Failed")) : undefined))}
      >
        {v.children as string}
      </ProgressButton>
    ),
    code: (v) =>
      jsx("ProgressButton", { onClick: raw("() => saveSettings(form)"), ...changed(v, progressControls, ["variant", "size", "resultDuration"]) }, v.children as string),
  },
  "origin-menu": {
    controls: menuControls,
    render: (v) => (
      <OriginMenu>
        <OriginMenuTrigger aria-label="Open menu" className="size-9 px-0">
          <MoreHorizontal className="size-4" />
        </OriginMenuTrigger>
        <OriginMenuContent
          side={v.side as "bottom"}
          align={v.align as "start"}
          sideOffset={v.sideOffset as number}
          avoidCollisions={v.avoidCollisions as boolean}
        >
          <OriginMenuLabel>File</OriginMenuLabel>
          <OriginMenuItem><Pencil /> Rename</OriginMenuItem>
          <OriginMenuItem><CopyIcon /> Duplicate</OriginMenuItem>
          <OriginMenuItem><Share /> Share</OriginMenuItem>
          <OriginMenuSeparator />
          <OriginMenuItem variant="destructive"><Trash2 /> Delete</OriginMenuItem>
        </OriginMenuContent>
      </OriginMenu>
    ),
    code: (v) =>
      `<OriginMenu>\n  <OriginMenuTrigger aria-label="More actions">\n    <MoreHorizontal className="size-4" />\n  </OriginMenuTrigger>\n` +
      indent(
        jsx(
          "OriginMenuContent",
          changed(v, menuControls, ["side", "align", "sideOffset", "avoidCollisions"]),
          `<OriginMenuItem onSelect={rename}><Pencil /> Rename</OriginMenuItem>\n<OriginMenuSeparator />\n<OriginMenuItem variant="destructive" onSelect={remove}>\n  <Trash2 /> Delete\n</OriginMenuItem>`
        )
      ) +
      `\n</OriginMenu>`,
  },
  "search-expand": {
    controls: searchControls,
    render: (v) => (
      <SearchExpand
        placeholder={v.placeholder as string}
        expandedWidth={v.expandedWidth as number}
        collapseOnBlur={v.collapseOnBlur as boolean}
      />
    ),
    code: (v) =>
      jsx("SearchExpand", { placeholder: v.placeholder as string, ...changed(v, searchControls, ["expandedWidth", "collapseOnBlur"]), onSubmit: raw("(q) => search(q)") }),
  },
  "velocity-tilt": {
    controls: tiltControls,
    remount: true,
    render: (v) => (
      <TiltDeck
        maxTilt={v.maxTilt as number}
        maxVelocity={v.maxVelocity as number}
        drag={v.drag === "x" ? "x" : true}
        swipe={v.swipe as boolean}
      />
    ),
    code: (v) =>
      jsx(
        "VelocityTilt",
        {
          ...changed(v, tiltControls, ["maxTilt", "maxVelocity"]),
          drag: v.drag === "x" ? undefined : raw("true"),
          onSwipe: v.swipe ? raw("(dir) => dismiss(card.id, dir)") : undefined,
          className: "rounded-2xl border bg-card p-6",
        },
        "{card.title}"
      ),
  },
  "liquid-heart": {
    controls: heartControls,
    remount: true,
    render: (v) => <HeartPlay {...v} />,
    code: (v) =>
      jsx("LiquidHeart", {
        liked: raw("liked"),
        onLikedChange: raw("setLiked"),
        count: v.showCount ? raw("likes") : undefined,
        ...changed(v, heartControls, ["size"]),
        liquidClassName: v.color === "rose" ? undefined : heartColors[v.color as keyof typeof heartColors],
      }),
  },
  "copy-button": {
    controls: copyControls,
    render: (v) => (
      <CopyButton
        value={v.value as string}
        label={v.label as string}
        copiedLabel={v.copiedLabel as string}
        size={v.size as "md"}
        iconOnly={v.iconOnly as boolean}
        resetAfter={v.resetAfter as number}
        aria-label={v.iconOnly ? "Copy" : undefined}
      />
    ),
    code: (v) =>
      jsx("CopyButton", {
        value: v.value as string,
        ...changed(v, copyControls, ["label", "copiedLabel", "size", "iconOnly", "resetAfter"]),
        "aria-label": v.iconOnly ? "Copy" : undefined,
      }),
  },
  "number-flow": {
    controls: numberControls,
    render: (v) => <NumberPlay value={v.value as number} style={v.style as string} size={v.display as string} />,
    code: (v) =>
      jsx("NumberFlow", {
        value: raw(v.style === "percent" ? "ratio" : "total"),
        format: numberFormatCode(v.style),
        prefix: (v.prefix as string) || undefined,
        suffix: (v.suffix as string) || undefined,
        className: "text-4xl font-semibold",
      }),
  },
  "stacked-toasts": {
    controls: toastControls,
    render: (v) => (
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const options = { description: (v.description as string) || undefined, toasterId: "playground" }
            if (v.type === "success") toast.success(v.title as string, options)
            else if (v.type === "error") toast.error(v.title as string, options)
            else toast(v.title as string, options)
          }}
          className="h-9 cursor-pointer rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Send toast
        </button>
        <p className="text-xs text-muted-foreground">Send a few, then hover the stack</p>
        <Toaster
          id="playground"
          hotkey={false}
          position={v.position as "bottom-right"}
          visibleToasts={v.visibleToasts as number}
          duration={v.duration as number}
          gap={v.gap as number}
        />
      </div>
    ),
    code: (v) => {
      const call = v.type === "default" ? "toast" : `toast.${v.type}`
      const opts = v.description ? `, {\n  description: "${v.description}",\n}` : ""
      return `// once, in app/layout.tsx\n${jsx("Toaster", changed(v, toastControls, ["position", "visibleToasts", "duration", "gap"]))}\n\n// anywhere\n${call}("${v.title}"${opts})`
    },
  },
  "text-morph": {
    controls: morphControls,
    remount: true,
    render: (v) => <MorphButton words={list(v.words)} stiffness={v.stiffness as number} damping={v.damping as number} />,
    code: (v) => {
      const words = list(v.words)
      return `<button onClick={next}>\n  ${jsx("TextMorph", { transition: spring(v, { stiffness: 380, damping: 32 }) }, `{${words.length > 1 ? `step === 0 ? "${words[0]}" : "${words[1]}"` : `"${words[0] ?? ""}"`}}`)}\n</button>`
    },
  },
  "morphing-popover": {
    controls: popoverControls,
    remount: true,
    render: (v) => (
      <div className={v.side === "top" ? "flex h-56 items-end" : "flex h-56 items-start"}>
        <MorphingPopover transition={{ type: "spring", stiffness: v.stiffness as number, damping: v.damping as number }}>
          <MorphingPopoverTrigger>
            <MessageSquare className="size-4" />
            {v.label as string}
          </MorphingPopoverTrigger>
          <MorphingPopoverContent aria-label={v.label as string} side={v.side as "bottom"} align={v.align as "start"}>
            <div className="flex w-72 flex-col gap-3 p-3">
              <p className="text-sm font-medium">{v.label as string}</p>
              <textarea rows={3} aria-label="Message" placeholder="What could be better?" className="resize-none rounded-md border bg-background p-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
              <div className="flex justify-end">
                <MorphingPopoverClose className="h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground">Send</MorphingPopoverClose>
              </div>
            </div>
          </MorphingPopoverContent>
        </MorphingPopover>
      </div>
    ),
    code: (v) =>
      `${jsx("MorphingPopover", { transition: spring(v, { stiffness: 420, damping: 36 }) }, `<MorphingPopoverTrigger>${v.label}</MorphingPopoverTrigger>\n${jsx(
        "MorphingPopoverContent",
        { "aria-label": v.label as string, ...changed(v, popoverControls, ["side", "align"]), className: "w-72 p-3" },
        `<textarea />\n<MorphingPopoverClose>Send</MorphingPopoverClose>`
      )}`)}`,
  },
  "border-beam": {
    controls: beamControls,
    render: (v) => {
      const beam = (
        <BorderBeam
          size={v.size as number}
          duration={v.duration as number}
          borderWidth={v.borderWidth as number}
          colorFrom={v.colorFrom as string}
          colorTo={v.colorTo as string}
          reverse={v.reverse as boolean}
        />
      )
      return v.target === "input" ? (
        <div className="relative w-80 rounded-full bg-background" style={{ border: `${v.borderWidth}px solid var(--border)` }}>
          <input aria-label="Ask anything" placeholder="Ask anything…" className="h-11 w-full rounded-full bg-transparent px-4 text-sm outline-none" />
          {beam}
        </div>
      ) : (
        <div className="relative w-80 rounded-2xl bg-background p-6" style={{ border: `${v.borderWidth}px solid var(--border)` }}>
          <p className="font-medium">Pro plan</p>
          <p className="mt-1 text-sm text-muted-foreground">Unlimited projects and priority builds.</p>
          {beam}
        </div>
      )
    },
    code: (v) =>
      `<div className="relative rounded-2xl border${v.borderWidth !== 1 ? `-${v.borderWidth}` : ""} p-6">\n  …\n  ${jsx(
        "BorderBeam",
        changed(v, beamControls, ["size", "duration", "borderWidth", "colorFrom", "colorTo", "reverse"])
      )}\n</div>`,
  },
  "gooey-merge": {
    controls: gooeyControls,
    remount: true,
    render: (v) => (
      <GooeyMerge
        label={v.label as string}
        direction={v.direction as "right"}
        size={v.size as number}
        spacing={v.spacing as number}
        actions={ACTIONS.slice(0, v.actions as number).map(({ label, icon }) => ({ label, icon }))}
      />
    ),
    code: (v) =>
      jsx("GooeyMerge", {
        label: v.label as string,
        ...changed(v, gooeyControls, ["direction", "size", "spacing"]),
        direction: v.direction as string,
        actions: raw(`[\n    ${ACTIONS.slice(0, v.actions as number).map((a) => `{ label: "${a.label}", icon: ${a.code}, onSelect: () => {} },`).join("\n    ")}\n  ]`),
      }),
  },
  "bot-avatar": {
    controls: botControls,
    render: (v) => <BotAvatar state={v.state as BotState} size={v.size as number} label={v.label as string} />,
    code: (v) =>
      jsx("BotAvatar", {
        state: raw(`status /* "${v.state}" */`),
        ...changed(v, botControls, ["size", "label"]),
      }),
  },
}

function HeartPlay(v: Values) {
  const [likes, setLikes] = React.useState(v.defaultLiked ? 129 : 128)
  return (
    <LiquidHeart
      defaultLiked={v.defaultLiked as boolean}
      onLikedChange={(liked) => setLikes((n) => n + (liked ? 1 : -1))}
      count={v.showCount ? likes : undefined}
      size={v.size as number}
      liquidClassName={heartColors[v.color as keyof typeof heartColors]}
    />
  )
}
