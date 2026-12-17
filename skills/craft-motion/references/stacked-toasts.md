# Stacked toasts (`toast`, `Toaster`)

`toast()` sends a notification from anywhere; no provider is needed. Mount one `<Toaster />` (usually in the root layout). The newest toast sits in front with up to `visibleToasts - 1` older ones peeking out behind it, scaled down. Hovering or focusing the stack fans it out to full height. Swiping a toast sideways dismisses it. Timers pause while the stack is hovered, focused or being dragged, and while the tab is hidden.

```tsx
import { Toaster, toast } from "@/components/ui/stacked-toasts"

// app/layout.tsx
<Toaster position="bottom-right" />

toast("Changes saved", { description: "Your profile is up to date." })
toast.success("Moved to trash", { action: { label: "Undo", onClick: restore } })
toast.error("Payment failed")
const id = toast("Uploading…", { duration: Infinity })
toast("Uploaded", { id }) // update in place
toast.dismiss(id) // or toast.dismiss() for all
```

`toast(title, options)` options:

| Option | Type | Default |
| --- | --- | --- |
| `id` | `string` (reuse to update in place) | generated |
| `description` | `ReactNode` | |
| `type` | `"default" \| "success" \| "error"` | `"default"` |
| `duration` | `number` (ms), `Infinity` to persist | Toaster's `duration` |
| `action` | `{ label: string; onClick: () => void }` | |
| `toasterId` | `string` (target a `Toaster` with that `id`) | default Toaster |

`Toaster` props:

| Prop | Type | Default |
| --- | --- | --- |
| `id` | `string` (shows only toasts with that `toasterId`) | |
| `position` | `"bottom-right" \| "bottom-left" \| "bottom-center" \| "top-right" \| "top-left" \| "top-center"` | `"bottom-right"` |
| `duration` | `number` (ms) | `4000` |
| `visibleToasts` | `number` | `3` |
| `gap` | `number` (px, fanned out) | `12` |
| `hotkey` | `string \| false` (used with Alt) | `"t"` |
| `label` | `string` | `"Notifications"` |
| `className`, `toastClassName` | `string` | |

Gotchas: the list is a polite `aria-live` region and error toasts use `role="alert"`. Alt+T focuses the newest toast; Escape or Delete dismisses the focused one. Each toast has a dismiss button. Mount one default `Toaster`; extra ones need an `id`, and toasts reach them via `toasterId`. Depends on `lucide-react` for icons.
