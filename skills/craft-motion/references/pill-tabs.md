# PillTabs

A `role="tablist"` row; the selected tab's highlight is a shared-layout element (`layoutId`), so it glides between tabs on a spring. Arrow keys, Home and End move selection (roving tabindex). It renders only the tab list: render panels yourself.

```tsx
import { PillTabs } from "@/components/ui/pill-tabs"

const items = [
  { value: "overview", label: "Overview", panelId: "panel-overview" },
  { value: "activity", label: "Activity", panelId: "panel-activity" },
]

<PillTabs items={items} value={tab} onValueChange={setTab} aria-label="Project sections" />
<div id={`panel-${tab}`} role="tabpanel">…</div>
```

| Prop | Type | Default |
| --- | --- | --- |
| `items` | `{ value, label, panelId?, disabled? }[]` | required |
| `value` / `defaultValue` | `string` | first item |
| `onValueChange` | `(value: string) => void` | |
| `pillClassName`, `tabClassName` | `string` | |
| `transition` | Motion `Transition` | spring 420/34 |

Gotchas: several `PillTabs` on one page are safe (each gets its own `layoutId` via `useId`). Keep the pill's radius in `style`, not a class, if you edit it: Motion corrects inline radius during the layout animation.
