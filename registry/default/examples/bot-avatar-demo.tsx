"use client"

import * as React from "react"

import { BotAvatar, type BotState } from "@/registry/default/ui/bot-avatar"
import { PillTabs } from "@/registry/default/ui/pill-tabs"

const states: BotState[] = ["idle", "listening", "talking"]

export default function BotAvatarDemo() {
  const [state, setState] = React.useState<BotState>("idle")
  return (
    <div className="flex flex-col items-center gap-4">
      <BotAvatar state={state} size={72} />
      <PillTabs
        aria-label="Bot state"
        items={states.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
        value={state}
        onValueChange={(v) => setState(v as BotState)}
      />
    </div>
  )
}
