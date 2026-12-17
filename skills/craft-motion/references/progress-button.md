# ProgressButton

On click the pill-shaped button collapses into a round spinner (`variant="spinner"`) or a thin progress bar (`variant="bar"`), then draws a tick (resolved) or a cross with a shake (rejected), and returns to idle. An invisible copy of the label reserves the idle width, so siblings never shift.

Return a promise from `onClick` and it runs itself:

```tsx
import { ProgressButton } from "@/components/ui/progress-button"

<ProgressButton onClick={() => saveSettings(form)}>Save changes</ProgressButton>
<ProgressButton variant="bar" progress={uploaded / total} onClick={upload}>Upload</ProgressButton>
```

Or drive it: `status={"idle" | "loading" | "success" | "error"}` (it then never resets itself).

| Prop | Type | Default |
| --- | --- | --- |
| `onClick` | `(e) => unknown` (a promise enables auto mode) | |
| `status`, `onStatusChange` | `ProgressStatus` | internal |
| `variant` | `"spinner" \| "bar"` | `"spinner"` |
| `progress` | `number` 0–1, bar only; omit for indeterminate | |
| `size` | `"sm" \| "md" \| "lg"` (32/40/48 px) | `"md"` |
| `resultDuration` | `number` (ms) | `1400` |
| `successClassName`, `errorClassName` | `string` | primary / destructive |

Gotchas: clicks are ignored while busy. Inside a `<form>`, pass `type="submit"` and call your handler from `onClick`, returning its promise; `onSubmit` alone won't drive the animation. Status changes are announced via a polite live region.
