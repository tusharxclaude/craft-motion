"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export function SidebarNav({ items }: { items: { name: string; title: string }[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Components">
      <ol className="flex flex-col gap-0.5">
        {items.map((item, i) => {
          const href = `/components/${item.name}`
          const active = pathname === href || pathname === `${href}/`
          return (
            <li key={item.name}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                  active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <span className="font-mono text-[10px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                {item.title}
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
