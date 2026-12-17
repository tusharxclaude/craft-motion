---
name: craft-motion
description: Eighteen Motion-powered shadcn components for high-craft transitions. Use when a React/shadcn UI needs a switch, a destructive or irreversible action, a hero call-to-action, tabs or a segmented control, a loading-to-content swap, an async submit button, a dropdown or overflow menu, a compact search field, a swipeable or draggable card, a like/favourite button, a copy button, an animated number or counter, toast notifications, a label whose text changes, a popover or inline form from a button, a glowing border, a floating action menu, or an AI agent avatar.
---

# craft-motion

Each component is one file installed into the project's `components/ui` by the shadcn CLI. The code becomes the project's own: read and edit it like any local component.

## 1. Pick the transition

Match the UI you are building to one row. If none fits, this skill does not apply.

| You are building | Install | Export |
| --- | --- | --- |
| A switch / on-off setting | `toggle-squash` | `ToggleSquash` |
| A delete, revoke, reset, or any irreversible action | `hold-to-confirm` | `HoldToConfirm` |
| A primary CTA that should feel alive (landing pages, empty states) | `magnetic-button` | `MagneticButton` |
| Tabs, a segmented control, a view switcher | `pill-tabs` | `PillTabs` |
| Content that loads async and currently shows a skeleton | `skeleton-handoff` | `SkeletonHandoff`, `SkeletonLine` |
| A submit / save / upload button that waits on a promise | `progress-button` | `ProgressButton` |
| A dropdown, overflow ("…") or actions menu | `origin-menu` | `OriginMenu`, `OriginMenuTrigger`, `OriginMenuContent`, `OriginMenuItem`, `OriginMenuSeparator`, `OriginMenuLabel` |
| A search field in a tight header or toolbar | `search-expand` | `SearchExpand` |
| A draggable or swipe-to-dismiss card, a card stack | `velocity-tilt` | `VelocityTilt` |
| A like, favourite, or upvote toggle | `liquid-heart` | `LiquidHeart` |
| A copy-to-clipboard button (code, command, link, key) | `copy-button` | `CopyButton` |
| A price, counter, stat or any number that changes | `number-flow` | `NumberFlow` |
| Toast / snackbar notifications | `stacked-toasts` | `toast`, `Toaster` |
| A button or label whose text changes with state ("Continue" → "Confirm") | `text-morph` | `TextMorph` |
| A button that opens a small inline panel or form (feedback, quick add, share) | `morphing-popover` | `MorphingPopover`, `MorphingPopoverTrigger`, `MorphingPopoverContent`, `MorphingPopoverClose`, `useMorphingPopover` |
| A highlighted card or input (featured plan, AI prompt box) | `border-beam` | `BorderBeam` |
| A floating action button that splits into actions, or shapes that melt together | `gooey-merge` | `GooeyMerge`, `Gooey`, `GooeyFilter` |
| An avatar for an AI agent or assistant that reflects its status | `bot-avatar` | `BotAvatar` |

## 2. Install

Check `components/ui/<name>.tsx` first; if it exists, it is already installed: use it.

```bash
npx shadcn@latest add https://tusharxclaude.github.io/craft-motion/r/<name>.json
```

If `components.json` maps a `@craft` registry, `npx shadcn@latest add @craft/<name>` works too; the GitHub shorthand `tusharxclaude/craft-motion/<name>` is the fallback when the site is unreachable. The CLI installs `motion` (and `lucide-react` for `search-expand`, `stacked-toasts` and `gooey-merge`) and rewrites imports to the project's aliases. Import from the installed path, e.g. `import { PillTabs } from "@/components/ui/pill-tabs"`.

Done when the file exists under the project's `ui` alias and `motion` is in `package.json`.

## 3. Wire it up

Read `references/<name>.md` for the component you picked before writing code: it holds the props, a working example, and the gotchas. Every component:

- is a client component (`"use client"`); render it from a client boundary in RSC apps.
- supports controlled and uncontrolled use (`value`/`defaultValue`, `checked`/`defaultChecked`, `open`/`defaultOpen`, …) with an `on…Change` callback.
- honours `prefers-reduced-motion` by itself: keep that intact when editing.
- styles with shadcn theme tokens (`bg-primary`, `bg-muted`, `text-muted-foreground`, …) and merges `className` last via `cn`, so override with Tailwind classes rather than editing the file.

Done when the component renders, its state flows through your handler, and it is reachable by keyboard.

## Editing a component

Keep the motion values and springs; restyle through `className`. Tuning lives in named constants near the top of each file (`SPRING`, `SIZES`, `DEFAULT_TRANSITION`). Motion's React API is imported from `motion/react`.
