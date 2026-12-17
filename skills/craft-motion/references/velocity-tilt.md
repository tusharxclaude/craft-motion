# VelocityTilt

A draggable card whose rotation follows drag *speed* (via `useVelocity`), smoothed by a spring: slow drags stay level, flicks lean hard, and it leans back the other way as it springs home. With `onSwipe`, a long or fast horizontal fling throws it off-screen, then calls back.

```tsx
import { VelocityTilt } from "@/components/ui/velocity-tilt"

<VelocityTilt
  onSwipe={(dir) => (dir === "right" ? accept(card) : reject(card))}
  className="grid h-64 w-48 place-items-center rounded-2xl border bg-card shadow-md"
>
  {card.title}
</VelocityTilt>
```

| Prop | Type | Default |
| --- | --- | --- |
| `maxTilt` | degrees | `16` |
| `maxVelocity` | px/s that gives `maxTilt` | `1800` |
| `drag` | `"x"` (rotate) or `true` (adds 3D `rotateX` from vertical speed) | `"x"` |
| `onSwipe` | `(dir: "left" \| "right") => void` | none: always springs home |
| `swipeOffset`, `swipeVelocity` | px, px/s | `140`, `700` |

Plus `motion.div` props. Gotchas: for stacks, position each card with a wrapper `div` (absolute + its own transform) and put `VelocityTilt` inside; the component owns `x`, `y`, `rotate` on its own element. Remove the card from state inside `onSwipe`. `drag="x"` leaves vertical page scrolling working on touch.
