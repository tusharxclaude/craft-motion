import registry from "@/registry.json"

export const REPO = "tusharxclaude/craft-motion"
export const GITHUB_URL = `https://github.com/${REPO}`
export const SITE_URL = "https://tusharxclaude.github.io/craft-motion"

export const components = registry.items.filter((item) => item.type === "registry:ui")

export const installCommand = (name: string) => `npx shadcn@latest add ${SITE_URL}/r/${name}.json`

export type RegistryComponent = (typeof components)[number]

export const getComponent = (name: string) => components.find((c) => c.name === name)

export const componentUrl = (name: string) => `${SITE_URL}/components/${name}/`

/**
 * One paste for Claude Code, Cursor or Codex: install line, the configured
 * usage from the playground, and the full API reference (every prop).
 */
export function buildPrompt({
  item,
  reference,
  snippet,
}: {
  item: RegistryComponent
  reference: string
  snippet?: string
}) {
  const deps = item.dependencies?.join(", ") ?? "motion"
  return [
    `Add the craft-motion "${item.title}" component to this project. ${item.description}`,
    "",
    "## Install",
    "",
    "```bash",
    installCommand(item.name),
    "```",
    "",
    `This needs a project set up with \`npx shadcn@latest init\`. The CLI writes components/ui/${item.name}.tsx and installs ${deps}. Import it from the installed path, e.g. \`@/components/ui/${item.name}\`.`,
    ...(snippet ? ["", "## Usage (as configured in the playground)", "", "```tsx", snippet, "```"] : []),
    "",
    "## API reference",
    "",
    reference.trim(),
    "",
    "Keep the component's prefers-reduced-motion handling and keyboard support intact when editing it.",
    `Docs and live playground: ${componentUrl(item.name)}`,
  ].join("\n")
}
