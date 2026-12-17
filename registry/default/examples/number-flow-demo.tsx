"use client"

import * as React from "react"

import { NumberFlow } from "@/registry/default/ui/number-flow"

export default function NumberFlowDemo() {
  const [value, setValue] = React.useState(1284.5)
  const nudge = (by: number) => setValue((v) => Math.max(0, Math.round((v + by) * 100) / 100))
  return (
    <div className="flex flex-col items-center gap-4">
      <NumberFlow
        value={value}
        format={{ style: "currency", currency: "USD" }}
        className="text-4xl font-semibold tracking-tight"
      />
      <div className="flex gap-2">
        {[-100, -1.25, 1.25, 100].map((by) => (
          <button
            key={by}
            type="button"
            onClick={() => nudge(by)}
            className="h-8 cursor-pointer rounded-md border bg-background px-3 font-mono text-xs hover:bg-muted"
          >
            {by > 0 ? "+" : "−"}
            {Math.abs(by)}
          </button>
        ))}
      </div>
    </div>
  )
}
