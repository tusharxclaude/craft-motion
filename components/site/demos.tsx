"use client"

import type { ComponentType } from "react"

import HoldToConfirmDemo from "@/registry/default/examples/hold-to-confirm-demo"
import LiquidHeartDemo from "@/registry/default/examples/liquid-heart-demo"
import MagneticButtonDemo from "@/registry/default/examples/magnetic-button-demo"
import OriginMenuDemo from "@/registry/default/examples/origin-menu-demo"
import PillTabsDemo from "@/registry/default/examples/pill-tabs-demo"
import ProgressButtonDemo from "@/registry/default/examples/progress-button-demo"
import SearchExpandDemo from "@/registry/default/examples/search-expand-demo"
import SkeletonHandoffDemo from "@/registry/default/examples/skeleton-handoff-demo"
import ToggleSquashDemo from "@/registry/default/examples/toggle-squash-demo"
import VelocityTiltDemo from "@/registry/default/examples/velocity-tilt-demo"

const demos: Record<string, ComponentType> = {
  "toggle-squash": ToggleSquashDemo,
  "hold-to-confirm": HoldToConfirmDemo,
  "magnetic-button": MagneticButtonDemo,
  "pill-tabs": PillTabsDemo,
  "skeleton-handoff": SkeletonHandoffDemo,
  "progress-button": ProgressButtonDemo,
  "origin-menu": OriginMenuDemo,
  "search-expand": SearchExpandDemo,
  "velocity-tilt": VelocityTiltDemo,
  "liquid-heart": LiquidHeartDemo,
}

export function Demo({ name }: { name: string }) {
  const Component = demos[name]
  return Component ? <Component /> : null
}
