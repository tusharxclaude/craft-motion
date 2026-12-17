"use client"

import * as React from "react"

import { VelocityTilt } from "@/registry/default/ui/velocity-tilt"

const cards = ["Lisbon", "Kyoto", "Oaxaca", "Tbilisi"]

export default function VelocityTiltDemo() {
  const [deck, setDeck] = React.useState(cards)
  const [last, setLast] = React.useState<string>()

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-44 w-36">
        {deck.map((city, i) => (
          <div
            key={city}
            className="absolute inset-0 transition-transform duration-300"
            style={{
              zIndex: deck.length - i,
              transform: `translateY(${i * 6}px) scale(${1 - i * 0.04})`,
            }}
          >
            <VelocityTilt
              onSwipe={(dir) => {
                setLast(`${city} → ${dir}`)
                setDeck((d) => d.filter((c) => c !== city))
              }}
              className="grid size-full place-items-center rounded-2xl border bg-card text-lg font-medium shadow-md"
            >
              {city}
            </VelocityTilt>
          </div>
        ))}
        {deck.length === 0 ? (
          <button
            type="button"
            onClick={() => setDeck(cards)}
            className="absolute inset-0 grid place-items-center rounded-2xl border border-dashed text-sm text-muted-foreground"
          >
            Reset deck
          </button>
        ) : null}
      </div>
      <p className="h-4 text-xs text-muted-foreground">{last ?? "Drag slowly, then flick"}</p>
    </div>
  )
}
