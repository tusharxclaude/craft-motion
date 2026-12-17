# HoldToConfirm

Press and hold; a ring and a background wash fill over `duration`. Release early and it drains back on a spring and nothing happens. Hold to full and `onConfirm` fires once, a tick draws, and it resets after `resetAfter`. Keyboard: hold Space or Enter. Use instead of a confirm dialog for destructive actions.

```tsx
import { HoldToConfirm } from "@/components/ui/hold-to-confirm"

<HoldToConfirm onConfirm={deleteProject} holdingLabel="Keep holding…" confirmedLabel="Deleted">
  Hold to delete
</HoldToConfirm>
```

| Prop | Type | Default |
| --- | --- | --- |
| `onConfirm` | `() => void` | required |
| `duration` | `number` (ms) | `1200` |
| `children` | label | `"Hold to delete"` |
| `holdingLabel`, `confirmedLabel` | `ReactNode` | `children`, `"Done"` |
| `resetAfter` | `number \| false` (ms) | `1600` |
| `variant` | `"destructive" \| "default"` | `"destructive"` |

Gotchas: there is no `onClick`: a click is too short to confirm, by design. Keep `duration` between 800 and 2000 ms. A screen-reader hint ("Press and hold to confirm") is built in via `aria-describedby`.
