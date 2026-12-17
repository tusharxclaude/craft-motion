"use client"

import * as React from "react"

import { TextMorph } from "@/registry/default/ui/text-morph"

const steps = ["Continue", "Confirm", "Confirmed"]

export default function TextMorphDemo() {
  const [step, setStep] = React.useState(0)
  return (
    <button
      type="button"
      onClick={() => setStep((s) => (s + 1) % steps.length)}
      className="inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <TextMorph>{steps[step]}</TextMorph>
    </button>
  )
}
