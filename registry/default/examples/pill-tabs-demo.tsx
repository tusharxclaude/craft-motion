"use client"

import * as React from "react"

import { PillTabs } from "@/registry/default/ui/pill-tabs"

const items = [
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
  { value: "settings", label: "Settings" },
  { value: "billing", label: "Billing" },
]

export default function PillTabsDemo() {
  const [tab, setTab] = React.useState("overview")
  return (
    <div className="flex flex-col items-center gap-3">
      <PillTabs items={items} value={tab} onValueChange={setTab} aria-label="Sections" />
      <p className="text-xs text-muted-foreground">Selected: {tab}</p>
    </div>
  )
}
