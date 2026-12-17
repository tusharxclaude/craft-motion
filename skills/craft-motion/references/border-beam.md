# BorderBeam

A small light that travels around its parent's border. Place it as the last child of a `relative` element that has a border (a card, an input wrapper). It fills the parent, follows its rounded corners (read from the parent's computed radius), and paints only on the border ring, via a mask. Decorative: `aria-hidden` with no pointer events.

```tsx
import { BorderBeam } from "@/components/ui/border-beam"

<div className="relative rounded-2xl border p-6">
  …
  <BorderBeam />
</div>
```

| Prop | Type | Default |
| --- | --- | --- |
| `size` | `number` (px, light length) | `72` |
| `duration` | `number` (s per lap) | `6` |
| `delay` | `number` (s) | `0` |
| `borderWidth` | `number` (px; match the parent's border) | `1` |
| `radius` | `number` (px) | parent's radius |
| `colorFrom`, `colorTo` | CSS colour | `#38bdf8`, `#a78bfa` |
| `reverse` | `boolean` | `false` |

Gotchas: the parent needs `position: relative` and a border. Use several beams with different `delay` values for more than one light. Uses CSS `offset-path: rect()`, which needs Chrome 116+, Safari 17.2+ or Firefox 122+. With reduced motion the light stays still near the top-left corner.
