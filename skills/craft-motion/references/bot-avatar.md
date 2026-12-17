# BotAvatar

A small animated face for an AI agent, in SVG.

- `idle`: it floats, blinks at random intervals and sometimes glances sideways.
- `listening`: the eyes widen, the head tilts, a ring pulses and the antenna glows.
- `talking`: the mouth moves in an uneven rhythm, the eyes narrow into a smile and the antenna blinks.

Drive `state` from your agent's status.

```tsx
import { BotAvatar } from "@/components/ui/bot-avatar"

<BotAvatar state={isStreaming ? "talking" : isRecording ? "listening" : "idle"} size={40} />
```

| Prop | Type | Default |
| --- | --- | --- |
| `state` | `"idle" \| "listening" \| "talking"` | `"idle"` |
| `size` | `number` (px) | `48` |
| `label` | `string` (state is appended) | `"AI assistant"` |
| `faceClassName` | `string` (colour via `text-*`) | `text-primary` |

Gotchas: it is `role="img"` with an `aria-label` such as "AI assistant, talking". It does not announce state changes; announce those in your own live region if they matter. The eyes and mouth use `fill-background`, so they always contrast with the face colour. With reduced motion each state is a still pose.
