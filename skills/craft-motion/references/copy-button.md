# CopyButton

A button that copies text. The copy icon folds away while a tick draws itself in, and the label crossfades to "Copied". Both labels share one grid cell, so the button keeps one width. Clicking again while it shows "Copied" restarts the timer and gives a small press bump; animations never stack.

```tsx
import { CopyButton } from "@/components/ui/copy-button"

<CopyButton value={command} />
<CopyButton value={() => editor.getValue()} iconOnly aria-label="Copy code" size="sm" />
```

| Prop | Type | Default |
| --- | --- | --- |
| `value` | `string \| (() => string)` | required |
| `label`, `copiedLabel` | `ReactNode` | `"Copy"`, `"Copied"` |
| `iconOnly` | `boolean` | `false` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |
| `resetAfter` | `number` (ms) | `1500` |
| `onCopy` | `(text: string) => void` | |
| `onError` | `(error: unknown) => void` | |

Gotchas: `iconOnly` needs an `aria-label`. It uses the Clipboard API and falls back to `execCommand("copy")` outside secure contexts; if both fail, `onError` fires and no tick shows. A polite live region announces "Copied to clipboard".
