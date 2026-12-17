import { readFileSync } from "node:fs"
import path from "node:path"

/** The component's API doc: the same file the agent skill reads. */
export function readReference(name: string) {
  return readFileSync(path.join(process.cwd(), "skills/craft-motion/references", `${name}.md`), "utf8")
}
