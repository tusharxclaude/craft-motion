"use client"

import { ArrowRight } from "lucide-react"

import { MagneticButton } from "@/registry/default/ui/magnetic-button"

export default function MagneticButtonDemo() {
  return (
    <MagneticButton>
      Get started <ArrowRight className="size-4" />
    </MagneticButton>
  )
}
