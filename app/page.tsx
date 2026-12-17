import Link from "next/link"

import { Demo } from "@/components/site/demos"
import { CopyCommand } from "@/components/site/copy-command"
import { GITHUB_URL, components, installCommand } from "@/lib/site"

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <header className="mb-14 max-w-2xl">
        <p className="mb-3 font-mono text-xs tracking-wide text-muted-foreground uppercase">
          shadcn registry · Motion · agent skill
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">craft-motion</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Eighteen high-craft transitions you can copy into any shadcn project with one command. Each one
          is a single file you own, built on Motion, accessible by keyboard, and calm under{" "}
          <code className="text-sm">prefers-reduced-motion</code>.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:max-w-md">
          <CopyCommand command={installCommand("pill-tabs")} />
          <CopyCommand command={installCommand("skill")} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          The second command installs the agent skill, so Claude Code and other agents know when and
          how to use each component.{" "}
          <Link href="/components/toggle-squash" className="underline underline-offset-4 hover:text-foreground">
            Browse the playgrounds
          </Link>{" "}
          ·{" "}
          <a href={GITHUB_URL} className="underline underline-offset-4 hover:text-foreground">
            GitHub
          </a>
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {components.map((item, i) => (
          <section
            key={item.name}
            id={item.name}
            className="flex flex-col overflow-hidden rounded-2xl border bg-card"
          >
            <div className="grid min-h-64 flex-1 place-items-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] p-8">
              <Demo name={item.name} />
            </div>
            <div className="flex flex-col gap-3 border-t p-5">
              <div>
                <h2 className="font-medium">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Link href={`/components/${item.name}`} className="hover:underline hover:underline-offset-4">
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              </div>
              <CopyCommand command={installCommand(item.name)} />
              <div className="flex gap-4 text-xs">
                <Link
                  href={`/components/${item.name}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  Playground and props →
                </Link>
                <a
                  href={`${GITHUB_URL}/blob/main/registry/default/ui/${item.name}.tsx`}
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  View source
                </a>
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
