# SearchExpand

A round search icon button that widens on a spring into a full search field (`role="search"` form) and focuses the input immediately. Escape clears and collapses; blurring while empty collapses; Enter calls `onSubmit`. A clear button appears once there's text.

```tsx
import { SearchExpand } from "@/components/ui/search-expand"

<SearchExpand placeholder="Search docs…" expandedWidth={280} onSubmit={(q) => router.push(`/search?q=${encodeURIComponent(q)}`)} />
```

| Prop | Type | Default |
| --- | --- | --- |
| `value` / `defaultValue`, `onValueChange` | `string` | `""` |
| `onSubmit` | `(value: string) => void` | |
| `open` / `defaultOpen`, `onOpenChange` | `boolean` | `false` |
| `expandedWidth` | `number` (px) | `260` |
| `collapseOnBlur` | `boolean` | `true` |
| `wrapperClassName` | classes for the form (border, bg) | |

Other props go to the `<input>` (`className` too). Gotchas: in a flex header, the expanding width pushes siblings: place it at the end of the row, or absolutely position it if neighbours must stay put. For live filtering, use `onValueChange`.
