"use client"

import * as React from "react"
import { Camera, FileText, Mic } from "lucide-react"

import { GooeyMerge } from "@/registry/default/ui/gooey-merge"

export default function GooeyMergeDemo() {
  const [picked, setPicked] = React.useState<string>()
  const actions = [
    { label: "Photo", icon: <Camera />, onSelect: () => setPicked("Photo") },
    { label: "Voice note", icon: <Mic />, onSelect: () => setPicked("Voice note") },
    { label: "Document", icon: <FileText />, onSelect: () => setPicked("Document") },
  ]
  return (
    <div className="flex flex-col items-center gap-3">
      <GooeyMerge actions={actions} direction="right" label="Attach" />
      <p className="text-xs text-muted-foreground">{picked ? `Picked: ${picked}` : "Tap +"}</p>
    </div>
  )
}
