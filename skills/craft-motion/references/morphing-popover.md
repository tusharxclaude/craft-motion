# MorphingPopover

A trigger that grows into its own panel: the button's surface (`layoutId`) expands into the panel and folds back into the button on close. The trigger's spot is held while the panel is open, so the page does not move. Focus moves into the panel on open (an element with `autoFocus`/`data-autofocus`, else the first focusable one). Escape and `MorphingPopoverClose` return focus to the trigger. Clicking outside or tabbing out closes it.

```tsx
import {
  MorphingPopover,
  MorphingPopoverClose,
  MorphingPopoverContent,
  MorphingPopoverTrigger,
  useMorphingPopover,
} from "@/components/ui/morphing-popover"

<MorphingPopover>
  <MorphingPopoverTrigger>Feedback</MorphingPopoverTrigger>
  <MorphingPopoverContent aria-label="Send feedback" className="w-72 p-3">
    <textarea />
    <MorphingPopoverClose>Cancel</MorphingPopoverClose>
  </MorphingPopoverContent>
</MorphingPopover>
```

| Component | Prop | Type | Default |
| --- | --- | --- | --- |
| `MorphingPopover` | `open` / `defaultOpen` | `boolean` | `false` |
| | `onOpenChange` | `(open: boolean) => void` | |
| | `transition` | Motion `Transition` | spring 420/36 |
| `MorphingPopoverContent` | `align` | `"start" \| "end"` (pinned edge) | `"start"` |
| | `side` | `"bottom" \| "top"` (grow direction) | `"bottom"` |
| `MorphingPopoverTrigger`, `MorphingPopoverClose` | button props | | |

`useMorphingPopover()` returns `{ open, close }` for use inside the panel, e.g. to close after a form submits.

Gotchas: the panel opens over the trigger's own position (it covers the trigger), unlike a dropdown placed below it. Leave room in that direction. Give the content an `aria-label` or `aria-labelledby` (it is a `role="dialog"`, non-modal). Keep `borderRadius` in `style` if you change it, so Motion can correct it while scaling.
