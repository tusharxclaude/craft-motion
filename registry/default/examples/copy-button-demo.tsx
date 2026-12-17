"use client"

import { CopyButton } from "@/registry/default/ui/copy-button"

export default function CopyButtonDemo() {
  const command = "npx shadcn@latest add @craft/copy-button"
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 rounded-lg border bg-background py-1 pr-1 pl-3 font-mono text-xs">
        <span className="truncate">{command}</span>
        <CopyButton value={command} size="sm" />
      </div>
      <CopyButton value="demo-token-7f3a9c" iconOnly aria-label="Copy API key" />
    </div>
  )
}
