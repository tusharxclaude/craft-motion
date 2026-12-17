# TextMorph

A string that changes by keeping the letters the old and new text share and morphing the rest. Shared letters glide to their new positions, and the others blur and fade in or out. The width animates to the new text's measured width. Use it inside buttons and labels whose text changes with state, e.g. "Continue" → "Confirm" → "Confirmed".

```tsx
import { TextMorph } from "@/components/ui/text-morph"

<button onClick={next}>
  <TextMorph>{step === 0 ? "Continue" : "Confirm"}</TextMorph>
</button>
```

| Prop | Type | Default |
| --- | --- | --- |
| `children` | `string` | required |
| `transition` | Motion `Transition` (letter movement and width) | spring 380/32 |

Gotchas: `children` must be a plain string. Letters pair by character and occurrence, so the 2nd "n" pairs with the 2nd "n", and matching is case-sensitive. It renders on one line (`white-space: pre`). Screen readers get the whole string; the per-letter spans are `aria-hidden`.
