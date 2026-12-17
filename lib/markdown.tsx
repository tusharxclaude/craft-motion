import * as React from "react"

/**
 * A small renderer for the skill's reference files: headings, paragraphs,
 * fenced code, pipe tables and lists, with inline code, bold and links.
 * Those files are the single source of the API docs, so the site renders
 * them instead of keeping a copy.
 */
export function Markdown({ source }: { source: string }) {
  return <div className="flex flex-col gap-4 text-sm leading-relaxed">{blocks(source)}</div>
}

function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const key = out.length
    if (m[1] !== undefined)
      out.push(<code key={key} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{m[1]}</code>)
    else if (m[2] !== undefined) out.push(<strong key={key}>{m[2]}</strong>)
    else
      out.push(
        <a key={key} href={m[4]} className="underline underline-offset-4 hover:text-foreground">
          {m[3]}
        </a>
      )
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, "|"))

function blocks(source: string) {
  const lines = source.replace(/\r/g, "").split("\n")
  const out: React.ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const key = out.length
    if (!line.trim()) {
      i++
    } else if (line.startsWith("```")) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++])
      i++
      out.push(
        <pre key={key} className="overflow-x-auto rounded-xl border bg-muted/50 p-4 font-mono text-xs leading-relaxed">
          <code>{code.join("\n")}</code>
        </pre>
      )
    } else if (/^#{1,3} /.test(line)) {
      const level = line.match(/^#+/)![0].length
      const text = line.replace(/^#+ /, "")
      // The page shows the title already; skip the file's H1.
      if (level > 1) out.push(<h3 key={key} className="mt-2 text-base font-medium">{inline(text)}</h3>)
      i++
    } else if (line.startsWith("|")) {
      const rows: string[] = []
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++])
      const [head, , ...body] = rows
      out.push(
        <div key={key} className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>{cells(head).map((c, j) => <th key={j} className="px-3 py-2 font-medium">{inline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, j) => (
                <tr key={j} className="border-t align-top">
                  {cells(r).map((c, k) => <td key={k} className="px-3 py-2">{inline(c)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    } else if (line.startsWith("- ")) {
      const items: string[] = []
      while (i < lines.length && lines[i].startsWith("- ")) items.push(lines[i++].slice(2))
      out.push(
        <ul key={key} className="list-disc space-y-1 pl-5 text-muted-foreground">
          {items.map((it, j) => <li key={j}>{inline(it)}</li>)}
        </ul>
      )
    } else {
      const para: string[] = []
      while (i < lines.length && lines[i].trim() && !/^(```|#|\||- )/.test(lines[i])) para.push(lines[i++])
      out.push(<p key={key} className="text-muted-foreground">{inline(para.join(" "))}</p>)
    }
  }
  return out
}
