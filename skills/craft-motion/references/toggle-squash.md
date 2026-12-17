# ToggleSquash

A `role="switch"` button. The knob is drawn from two edges on two springs: the leading edge moves fast, the trailing edge lags, so the knob stretches toward where it is going and settles round. Pressing pre-stretches it.

```tsx
import { ToggleSquash } from "@/components/ui/toggle-squash"

<label className="flex items-center justify-between">
  Notifications
  <ToggleSquash checked={on} onCheckedChange={setOn} />
</label>
```

| Prop | Type | Default |
| --- | --- | --- |
| `checked` / `defaultChecked` | `boolean` | `false` |
| `onCheckedChange` | `(checked: boolean) => void` | |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |
| `name`, `value` | `string` | renders a hidden checkbox for `<form>` posts |
| `knobClassName` | `string` | knob colour/shadow |

Plus all `<button>` props. Give it an accessible name: wrap in a `<label>` or pass `aria-label`.

Gotchas: track colours are `bg-primary` (on) and `bg-input` (off); override with `className="data-[state=checked]:bg-emerald-500"`. Sizes are px-based (`SIZES`), not Tailwind classes, because the springs need exact travel distances.
