"use client"

import { BorderBeam } from "@/registry/default/ui/border-beam"

export default function BorderBeamDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="relative rounded-2xl border bg-background p-5">
        <p className="text-sm font-medium">Pro plan</p>
        <p className="mt-1 text-sm text-muted-foreground">Unlimited projects and priority builds.</p>
        <BorderBeam />
      </div>
      <div className="relative rounded-full border bg-background">
        <input
          aria-label="Ask anything"
          placeholder="Ask anything…"
          className="h-10 w-full rounded-full bg-transparent px-4 text-sm outline-none"
        />
        <BorderBeam size={48} duration={4} colorFrom="#f472b6" colorTo="#fb923c" />
      </div>
    </div>
  )
}
