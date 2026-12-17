# LiquidHeart

A like toggle (`aria-pressed`). Liking raises a liquid level inside the heart outline on an underdamped spring, so it sloshes; the surface waves and tilts, and the heart squashes and wobbles. Unliking drains it. An optional `count` rolls up or down.

```tsx
import { LiquidHeart } from "@/components/ui/liquid-heart"

<LiquidHeart liked={liked} onLikedChange={setLiked} count={likes} />
```

| Prop | Type | Default |
| --- | --- | --- |
| `liked` / `defaultLiked`, `onLikedChange` | `boolean` | `false` |
| `count` | `number` | hidden |
| `size` | icon px | `24` |
| `liquidClassName` | liquid fill, e.g. `"fill-sky-500"` | `fill-rose-500` |
| `aria-label` | | `"Like"` |

Gotchas: the outline colour comes from `text-*` (rose when liked, muted otherwise); change both `className="data-[state=on]:text-sky-500"` and `liquidClassName` to recolour. Update the count optimistically together with `liked` so the roll direction matches.
