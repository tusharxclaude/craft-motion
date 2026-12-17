"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(command)
        setCopied(true)
        setTimeout(() => setCopied(false), 1200)
      }}
      className="group flex w-full items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-left font-mono text-xs text-muted-foreground hover:text-foreground"
    >
      <span className="truncate">{command}</span>
      {copied ? <Check className="size-3.5 shrink-0" /> : <Copy className="size-3.5 shrink-0 opacity-60 group-hover:opacity-100" />}
      <span className="sr-only">{copied ? "Copied" : "Copy command"}</span>
    </button>
  )
}
