"use client"

import * as React from "react"

import { ToggleSquash } from "@/registry/default/ui/toggle-squash"

export default function ToggleSquashDemo() {
  const [wifi, setWifi] = React.useState(true)
  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center justify-between gap-8 text-sm">
        Wi-Fi
        <ToggleSquash checked={wifi} onCheckedChange={setWifi} aria-label="Wi-Fi" />
      </label>
      <div className="flex items-center gap-4">
        <ToggleSquash size="sm" aria-label="Small" />
        <ToggleSquash size="md" defaultChecked aria-label="Medium" />
        <ToggleSquash size="lg" aria-label="Large" />
      </div>
    </div>
  )
}
