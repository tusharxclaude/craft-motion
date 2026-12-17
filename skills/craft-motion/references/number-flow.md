# NumberFlow

Renders a number whose digits roll on their own: each changed digit slides up when the value rises and down when it falls; unchanged digits stay still. Digits use tabular figures and a fixed-width slot, so nothing around the number moves while it rolls. Formatting goes through `Intl.NumberFormat`.

```tsx
import { NumberFlow } from "@/components/ui/number-flow"

<NumberFlow value={price} format={{ style: "currency", currency: "USD" }} className="text-3xl font-semibold" />
<NumberFlow value={followers} format={{ notation: "compact" }} suffix=" followers" />
```

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `number` | required |
| `format` | `Intl.NumberFormatOptions` | |
| `locale` | `string` | browser locale |
| `prefix`, `suffix` | `string` | `""` |
| `transition` | Motion `Transition` | spring 280/26 |

Gotchas: slots are keyed from the right, so the units digit keeps its slot when the number gains a digit; the new leading digit rolls in. The visible digits are `aria-hidden`, and a visually hidden copy holds the full formatted value for screen readers. Wrap it in your own `aria-live` region if the change should be announced.
