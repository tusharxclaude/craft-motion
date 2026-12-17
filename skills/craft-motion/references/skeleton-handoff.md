# SkeletonHandoff

Wraps a skeleton and the real content in one CSS grid cell. When `loading` turns false the skeleton fades out while the content fades and un-blurs in, in the same spot, so nothing jumps. `aria-busy` is set while loading.

```tsx
import { SkeletonHandoff, SkeletonLine } from "@/components/ui/skeleton-handoff"

<SkeletonHandoff
  loading={isLoading}
  skeleton={
    <div className="text-sm">
      <SkeletonLine width="40%" />
      <SkeletonLine width="90%" />
    </div>
  }
>
  <div className="text-sm">
    <p>{user.name}</p>
    <p>{user.bio}</p>
  </div>
</SkeletonHandoff>
```

| Prop | Type | Default |
| --- | --- | --- |
| `loading` | `boolean` | required |
| `skeleton` | `ReactNode` | required |
| `duration` | `number` (s) | `0.35` |

`SkeletonLine` takes `width` (any CSS width) and is exactly `1lh` tall.

The zero-shift rule: the skeleton must have the content's box. Mirror the content's wrapper, padding and typography classes in the skeleton, and use one `SkeletonLine` per text line with the same text classes (`text-sm` line on `text-sm` text). Put the border/padding on `SkeletonHandoff`'s `className` so both layers share it. For lists of unknown length, render one skeleton row per expected item.
