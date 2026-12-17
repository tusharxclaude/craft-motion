# GooeyMerge (`GooeyMerge`, `Gooey`, `GooeyFilter`)

`GooeyMerge` is a round button that splits into action buttons. Each blob stretches out of the main one and melts back into it on close, thanks to an SVG goo filter (blur, then an alpha threshold). The blobs sit on a filtered decorative layer and the real buttons with crisp icons sit above it, so text never blurs.

```tsx
import { GooeyMerge } from "@/components/ui/gooey-merge"
import { Camera, Mic } from "lucide-react"

<GooeyMerge
  label="Attach"
  direction="right"
  actions={[
    { label: "Photo", icon: <Camera />, onSelect: takePhoto },
    { label: "Voice note", icon: <Mic />, onSelect: record },
  ]}
/>
```

| Prop | Type | Default |
| --- | --- | --- |
| `actions` | `{ label, icon, onSelect? }[]` | required |
| `open` / `defaultOpen` | `boolean` | `false` |
| `onOpenChange` | `(open: boolean) => void` | |
| `direction` | `"up" \| "down" \| "left" \| "right"` | `"up"` |
| `size` | `number` (px, blob diameter) | `48` |
| `spacing` | `number` (px between blobs) | `12` |
| `label` | `string` (toggle's accessible name) | `"Actions"` |
| `blobClassName` | `string` (blob colour) | `bg-primary` |

For your own goo shapes, wrap solid elements in `<Gooey blur={10}>` and animate them. `GooeyFilter` is the bare `<filter>` if you need it elsewhere.

Gotchas: actions are hidden from the tab order while closed. Escape closes and refocuses the toggle; choosing an action closes it too. The open actions extend outside the toggle's box, so leave room in `direction`. Anything inside `Gooey` blurs, so keep text out of it. Depends on `lucide-react` for the plus icon.
