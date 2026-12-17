import registry from "@/registry.json"

export const REPO = "tusharxclaude/craft-motion"
export const GITHUB_URL = `https://github.com/${REPO}`
export const SITE_URL = "https://tusharxclaude.github.io/craft-motion"

export const components = registry.items.filter((item) => item.type === "registry:ui")

export const installCommand = (name: string) => `npx shadcn@latest add ${SITE_URL}/r/${name}.json`
