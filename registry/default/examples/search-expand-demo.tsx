"use client"

import * as React from "react"

import { SearchExpand } from "@/registry/default/ui/search-expand"

export default function SearchExpandDemo() {
  const [submitted, setSubmitted] = React.useState("")
  return (
    <div className="flex flex-col items-center gap-3">
      <SearchExpand placeholder="Search docs…" onSubmit={setSubmitted} />
      <p className="h-4 text-xs text-muted-foreground">
        {submitted ? `Searched for “${submitted}”` : "Click the icon, type, press Enter"}
      </p>
    </div>
  )
}
