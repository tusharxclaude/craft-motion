"use client"

import * as React from "react"

import { HoldToConfirm } from "@/registry/default/ui/hold-to-confirm"

export default function HoldToConfirmDemo() {
  const [deleted, setDeleted] = React.useState(0)
  return (
    <div className="flex flex-col items-center gap-3">
      <HoldToConfirm
        onConfirm={() => setDeleted((n) => n + 1)}
        holdingLabel="Keep holding…"
        confirmedLabel="Deleted"
      >
        Hold to delete project
      </HoldToConfirm>
      <p className="text-xs text-muted-foreground">Deleted {deleted} times</p>
    </div>
  )
}
