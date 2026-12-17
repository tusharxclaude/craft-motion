"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { CopyButton } from "@/registry/default/ui/copy-button"
import { CopyCommand } from "@/components/site/copy-command"
import { Demo } from "@/components/site/demos"
import { defaults, playgrounds, type Control, type Values } from "@/components/site/playgrounds"
import { GITHUB_URL, buildPrompt, installCommand, type RegistryComponent } from "@/lib/site"

const stage =
  "relative grid place-items-center overflow-hidden rounded-3xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]"

export function Showcase({
  item,
  index,
  reference,
  api,
}: {
  item: RegistryComponent
  index: number
  reference: string
  /** The reference doc, rendered on the server. */
  api: React.ReactNode
}) {
  const playground = playgrounds[item.name]
  const [values, setValues] = React.useState<Values>(() => defaults(playground.controls))
  const snippet = playground.code(values)
  const set = (key: string, value: Values[string]) => setValues((v) => ({ ...v, [key]: value }))

  return (
    <article className="flex min-w-0 flex-col gap-10">
      <header className="flex flex-col gap-4">
        <p className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{item.title}</h1>
        <p className="max-w-2xl text-muted-foreground">{item.description}</p>
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            value={() => buildPrompt({ item, reference, snippet })}
            label="Copy prompt"
            copiedLabel="Prompt copied"
            className="border-transparent bg-primary text-primary-foreground hover:bg-primary/90"
          />
          <a
            href={`${GITHUB_URL}/blob/main/registry/default/ui/${item.name}.tsx`}
            className="inline-flex h-9 items-center rounded-md border bg-background px-3.5 text-sm font-medium shadow-xs hover:bg-muted"
          >
            Source
          </a>
          <span className="text-xs text-muted-foreground">
            Install line, your playground settings and every prop, ready for Claude Code, Cursor or Codex.
          </span>
        </div>
        <div className="max-w-xl">
          <CopyCommand command={installCommand(item.name)} />
        </div>
      </header>

      <section aria-label="Live demo" className={`${stage} min-h-[440px] p-10`}>
        <Demo name={item.name} />
      </section>

      <section aria-labelledby="playground" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 id="playground" className="text-xl font-semibold tracking-tight">Playground</h2>
          <button
            type="button"
            onClick={() => setValues(defaults(playground.controls))}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" /> Reset
          </button>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className={`${stage} min-h-[360px] p-8`}>
            <React.Fragment key={playground.remount ? JSON.stringify(values) : undefined}>
              {playground.render(values)}
            </React.Fragment>
          </div>
          <form
            aria-label="Props"
            onSubmit={(e) => e.preventDefault()}
            className="flex flex-col gap-4 rounded-3xl border bg-card p-5"
          >
            {playground.controls.map((control) => (
              <Field key={control.key} control={control} value={values[control.key]} onChange={(v) => set(control.key, v)} />
            ))}
          </form>
        </div>
        <div className="relative">
          <pre className="overflow-x-auto rounded-2xl border bg-muted/50 p-4 pr-14 font-mono text-xs leading-relaxed">
            <code>{snippet}</code>
          </pre>
          <CopyButton value={snippet} iconOnly size="sm" aria-label="Copy code" className="absolute top-3 right-3" />
        </div>
      </section>

      <section aria-labelledby="api" className="flex flex-col gap-4">
        <h2 id="api" className="text-xl font-semibold tracking-tight">API</h2>
        {api}
      </section>
    </article>
  )
}

function Field({
  control,
  value,
  onChange,
}: {
  control: Control
  value: Values[string]
  onChange: (value: Values[string]) => void
}) {
  const id = `control-${control.key}`
  const label = (
    <label htmlFor={id} className="text-xs font-medium">
      {control.label}
    </label>
  )
  const input =
    "h-8 w-full rounded-md border bg-background px-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

  switch (control.type) {
    case "boolean":
      return (
        <div className="flex items-center justify-between gap-3">
          {label}
          <input
            id={id}
            type="checkbox"
            checked={value as boolean}
            onChange={(e) => onChange(e.target.checked)}
            className="size-4 cursor-pointer accent-primary"
          />
        </div>
      )
    case "select":
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <select id={id} value={value as string} onChange={(e) => onChange(e.target.value)} className={input}>
            {control.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      )
    case "number":
      return (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            {label}
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{value as number}</span>
          </div>
          <input
            id={id}
            type="range"
            min={control.min}
            max={control.max}
            step={control.step}
            value={value as number}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full cursor-pointer accent-primary"
          />
        </div>
      )
    case "color":
      return (
        <div className="flex items-center justify-between gap-3">
          {label}
          <input
            id={id}
            type="color"
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-12 cursor-pointer rounded-md border bg-background p-0.5"
          />
        </div>
      )
    default:
      return (
        <div className="flex flex-col gap-1.5">
          {label}
          <input id={id} type="text" value={value as string} onChange={(e) => onChange(e.target.value)} className={input} />
        </div>
      )
  }
}
