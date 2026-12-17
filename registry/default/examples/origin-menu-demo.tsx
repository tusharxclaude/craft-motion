"use client"

import { Copy, MoreHorizontal, Pencil, Share, Trash2 } from "lucide-react"

import {
  OriginMenu,
  OriginMenuContent,
  OriginMenuItem,
  OriginMenuLabel,
  OriginMenuSeparator,
  OriginMenuTrigger,
} from "@/registry/default/ui/origin-menu"

function Menu({ align }: { align: "start" | "center" | "end" }) {
  return (
    <OriginMenu>
      <OriginMenuTrigger aria-label={`Open ${align} menu`} className="size-9 px-0">
        <MoreHorizontal className="size-4" />
      </OriginMenuTrigger>
      <OriginMenuContent align={align}>
        <OriginMenuLabel>File</OriginMenuLabel>
        <OriginMenuItem>
          <Pencil /> Rename
        </OriginMenuItem>
        <OriginMenuItem>
          <Copy /> Duplicate
        </OriginMenuItem>
        <OriginMenuItem>
          <Share /> Share
        </OriginMenuItem>
        <OriginMenuSeparator />
        <OriginMenuItem variant="destructive">
          <Trash2 /> Delete
        </OriginMenuItem>
      </OriginMenuContent>
    </OriginMenu>
  )
}

export default function OriginMenuDemo() {
  return (
    <div className="flex w-full max-w-md items-center justify-between">
      <Menu align="start" />
      <Menu align="center" />
      <Menu align="end" />
    </div>
  )
}
