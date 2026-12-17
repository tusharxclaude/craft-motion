"use client"

import { ProgressButton } from "@/registry/default/ui/progress-button"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function ProgressButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ProgressButton onClick={() => wait(1500)}>Save changes</ProgressButton>
      <ProgressButton variant="bar" onClick={() => wait(1800)}>
        Upload file
      </ProgressButton>
      <ProgressButton
        onClick={() => wait(1200).then(() => Promise.reject(new Error("Nope")))}
      >
        Fails
      </ProgressButton>
    </div>
  )
}
