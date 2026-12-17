"use client"

import * as React from "react"

import { LiquidHeart } from "@/registry/default/ui/liquid-heart"

export default function LiquidHeartDemo() {
  const [liked, setLiked] = React.useState(false)
  return (
    <div className="flex items-center gap-6">
      <LiquidHeart
        liked={liked}
        onLikedChange={setLiked}
        count={liked ? 129 : 128}
        size={28}
      />
      <LiquidHeart size={40} aria-label="Favourite" />
    </div>
  )
}
