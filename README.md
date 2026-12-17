# craft-motion

**[Live demo](https://tusharxclaude.github.io/craft-motion)**: every component has a page with a large demo, a props playground, and a **Copy prompt** button that hands Claude Code, Cursor or Codex the install line, your settings and every prop in one paste.

Eighteen high-craft UI transitions for [shadcn/ui](https://ui.shadcn.com), built on [Motion](https://motion.dev). Each one is a single file the shadcn CLI copies into your project, so you own the code. Ships with an [Agent Skill](skills/craft-motion/SKILL.md) so Claude Code, Codex, Cursor and other agents know when and how to use them.

| # | Component | What it does |
| --- | --- | --- |
| 01 | `toggle-squash` | Switch knob stretches as it slides, then settles round |
| 02 | `hold-to-confirm` | Press and hold while a ring fills; release early to cancel |
| 03 | `magnetic-button` | Button leans toward the cursor when it gets close |
| 04 | `pill-tabs` | Highlight pill glides behind tabs to the tapped one |
| 05 | `skeleton-handoff` | Skeleton crossfades into content in place, zero layout shift |
| 06 | `progress-button` | Button shrinks into a spinner or bar, then draws a tick |
| 07 | `origin-menu` | Menu grows out of the exact trigger that opened it |
| 08 | `search-expand` | Search icon widens into a full search field |
| 09 | `velocity-tilt` | Card tilts in proportion to drag / swipe speed |
| 10 | `liquid-heart` | Like heart fills like liquid and wobbles |
| 11 | `copy-button` | Copy icon morphs into a drawn tick, label swaps, width fixed |
| 12 | `number-flow` | Digits roll up or down on their own, no layout shift |
| 13 | `stacked-toasts` | `toast()` + `Toaster`: stacked, fan out on hover, swipe to dismiss |
| 14 | `text-morph` | Label keeps shared letters and morphs the rest |
| 15 | `morphing-popover` | Trigger grows into its own panel, folds back on close |
| 16 | `border-beam` | A small light travels around a card or input border |
| 17 | `gooey-merge` | Action blobs stretch out of a button and melt back in |
| 18 | `bot-avatar` | AI agent face with idle, listening and talking states |

Every component is keyboard accessible, respects `prefers-reduced-motion`, uses shadcn theme tokens, and depends only on `motion` (plus `lucide-react` for `search-expand`, `stacked-toasts` and `gooey-merge`). No Radix or Base UI, so it works with either shadcn style.

## Install

In a project set up with `npx shadcn@latest init`:

```bash
npx shadcn@latest add https://tusharxclaude.github.io/craft-motion/r/pill-tabs.json
```

Swap `pill-tabs` for any name above. Add `-demo` (e.g. `pill-tabs-demo`) to also get a usage example. The GitHub shorthand `npx shadcn@latest add tusharxclaude/craft-motion/pill-tabs` works too.

### Namespaced registry (optional)

Add the registry to `components.json`:

```json
{
  "registries": {
    "@craft": "https://tusharxclaude.github.io/craft-motion/r/{name}.json"
  }
}
```

Then `npx shadcn@latest add @craft/pill-tabs`. This also makes the components browsable through the [shadcn MCP server](https://ui.shadcn.com/docs/mcp) (`npx shadcn@latest mcp init`).

## For AI agents

**Into a project** (Claude Code reads `.claude/skills`):

```bash
npx shadcn@latest add https://tusharxclaude.github.io/craft-motion/r/skill.json
```

**As a Claude Code plugin** (available in every project):

```bash
claude plugin marketplace add tusharxclaude/craft-motion
```

```bash
claude plugin install craft-motion@craft-motion
```

**Other agents**: copy [`skills/craft-motion`](skills/craft-motion) into the agent's skills folder (e.g. `.agents/skills/` for Codex), or point it at [`llms.txt`](https://tusharxclaude.github.io/craft-motion/llms.txt).

The skill maps intents ("a delete button", "tabs", "a like button") to components, installs them, and reads a per-component reference with props and gotchas before wiring them up.

## Usage

```tsx
import { ProgressButton } from "@/components/ui/progress-button"

<ProgressButton onClick={() => saveSettings(form)}>Save changes</ProgressButton>
```

Full props and examples for each component live in [`skills/craft-motion/references`](skills/craft-motion/references), the same docs the agent reads.

## Develop

```bash
npm install
```

```bash
npm run dev
```

`npm run registry:build` regenerates `public/r/*.json` from `registry.json` (it also runs before `npm run build`). Pushing to `main` deploys the site and registry to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

`border-beam`, `gooey-merge` and `bot-avatar` are inspired by effects showcased on [libraries.dev](https://libraries.dev); they are written from scratch.

## License

MIT
