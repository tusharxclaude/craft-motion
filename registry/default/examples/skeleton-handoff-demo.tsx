"use client"

import * as React from "react"

import { SkeletonHandoff, SkeletonLine } from "@/registry/default/ui/skeleton-handoff"

export default function SkeletonHandoffDemo() {
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setLoading(false), 1600)
    return () => clearTimeout(t)
  }, [loading])

  return (
    <div className="flex w-72 flex-col items-start gap-3">
      <SkeletonHandoff
        loading={loading}
        className="w-full rounded-xl border p-4"
        skeleton={
          <div className="flex gap-3">
            <span className="size-10 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="flex-1">
              <SkeletonLine className="text-sm" width="45%" />
              <SkeletonLine className="text-sm" width="90%" />
              <SkeletonLine className="text-sm" width="70%" />
            </div>
          </div>
        }
      >
        <div className="flex gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
            AL
          </span>
          <div className="flex-1 text-sm">
            <p className="font-medium">Ada Lovelace</p>
            <p className="text-muted-foreground">Shipped the new analytical engine and two notes.</p>
          </div>
        </div>
      </SkeletonHandoff>
      <button
        type="button"
        onClick={() => setLoading(true)}
        className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Reload
      </button>
    </div>
  )
}
