import Link from "next/link"

import { SidebarNav } from "@/components/site/sidebar-nav"
import { GITHUB_URL, components } from "@/lib/site"

export default function ComponentsLayout({ children }: LayoutProps<"/components">) {
  const items = components.map(({ name, title }) => ({ name, title }))
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-6">
          <Link href="/" className="font-semibold tracking-tight">
            craft-motion
          </Link>
          <a href={GITHUB_URL} className="text-sm text-muted-foreground hover:text-foreground">
            GitHub
          </a>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-10 px-6 py-10 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <SidebarNav items={items} />
          </div>
        </aside>
        <main className="min-w-0">
          <details className="mb-8 rounded-xl border p-3 lg:hidden">
            <summary className="cursor-pointer text-sm font-medium">All components</summary>
            <div className="mt-3">
              <SidebarNav items={items} />
            </div>
          </details>
          {children}
        </main>
      </div>
    </div>
  )
}
