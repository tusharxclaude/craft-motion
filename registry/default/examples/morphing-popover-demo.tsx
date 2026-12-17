"use client"

import * as React from "react"
import { MessageSquare } from "lucide-react"

import {
  MorphingPopover,
  MorphingPopoverClose,
  MorphingPopoverContent,
  MorphingPopoverTrigger,
  useMorphingPopover,
} from "@/registry/default/ui/morphing-popover"

function FeedbackForm() {
  const { close } = useMorphingPopover()
  return (
    <form
      className="flex w-72 flex-col gap-3 p-3"
      onSubmit={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <label htmlFor="feedback" className="text-sm font-medium">
        Feedback
      </label>
      <textarea
        id="feedback"
        rows={3}
        placeholder="What could be better?"
        className="resize-none rounded-md border bg-background p-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <div className="flex justify-end gap-2">
        <MorphingPopoverClose className="h-8 rounded-md px-3 text-sm text-muted-foreground hover:bg-muted">
          Cancel
        </MorphingPopoverClose>
        <button
          type="submit"
          className="h-8 cursor-pointer rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Send
        </button>
      </div>
    </form>
  )
}

export default function MorphingPopoverDemo() {
  return (
    <div className="flex h-48 items-start">
      <MorphingPopover>
        <MorphingPopoverTrigger>
          <MessageSquare className="size-4" />
          Feedback
        </MorphingPopoverTrigger>
        <MorphingPopoverContent aria-label="Send feedback">
          <FeedbackForm />
        </MorphingPopoverContent>
      </MorphingPopover>
    </div>
  )
}
