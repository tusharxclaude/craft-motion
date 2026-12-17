"use client"

import { Toaster, toast } from "@/registry/default/ui/stacked-toasts"

const messages = [
  ["Changes saved", "Your profile is up to date."],
  ["Invite sent", "ana@example.com will get an email shortly."],
  ["Export ready", "report-q3.csv (2.4 MB)"],
  ["Deploy finished", "Production is running the latest build."],
] as const

let n = 0

export default function StackedToastsDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={() => {
          const [title, description] = messages[n++ % messages.length]
          toast(title, { description })
        }}
        className="h-9 cursor-pointer rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground"
      >
        Show toast
      </button>
      <button
        type="button"
        onClick={() =>
          toast.success("File moved to trash", {
            action: { label: "Undo", onClick: () => toast("Restored") },
          })
        }
        className="h-9 cursor-pointer rounded-md border bg-background px-3.5 text-sm font-medium hover:bg-muted"
      >
        With action
      </button>
      <button
        type="button"
        onClick={() => toast.error("Payment failed", { description: "The card was declined." })}
        className="h-9 cursor-pointer rounded-md border bg-background px-3.5 text-sm font-medium hover:bg-muted"
      >
        Error
      </button>
      <Toaster />
    </div>
  )
}
