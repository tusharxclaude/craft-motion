# MagneticButton

A button that drifts toward the cursor within `radius` px of its edge, with the label drifting a bit further (`parallax`) for depth, then springs home. Mouse only; touch and reduced-motion users get a static button.

```tsx
import { MagneticButton } from "@/components/ui/magnetic-button"

<MagneticButton onClick={start}>Get started <ArrowRight className="size-4" /></MagneticButton>
```

| Prop | Type | Default |
| --- | --- | --- |
| `strength` | `number` (0–1) | `0.35` |
| `radius` | `number` (px) | `80` |
| `parallax` | `number` (0 disables) | `0.35` |
| `wrapperClassName` | classes for the non-moving hit area | |

Plus `motion.button` props. Gotchas: use one or two per screen, on primary actions; a whole toolbar of magnetic buttons feels seasick. The wrapper is measured (it never moves), so put layout classes like `w-full` on `wrapperClassName` and visual classes on `className`.
