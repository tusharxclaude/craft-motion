# OriginMenu

A dropdown menu whose `transform-origin` is the centre of the trigger that opened it, so it visibly grows out of that button, wherever the menu is aligned. Items stagger in. Self-contained: no Radix or Base UI. Keyboard: Arrow keys, Home, End, Enter/Space select, Escape closes and refocuses the trigger, Tab closes; outside press closes; flips above the trigger when there's no room below.

```tsx
import {
  OriginMenu, OriginMenuTrigger, OriginMenuContent,
  OriginMenuItem, OriginMenuSeparator, OriginMenuLabel,
} from "@/components/ui/origin-menu"

<OriginMenu>
  <OriginMenuTrigger aria-label="More actions"><MoreHorizontal className="size-4" /></OriginMenuTrigger>
  <OriginMenuContent align="end">
    <OriginMenuLabel>File</OriginMenuLabel>
    <OriginMenuItem onSelect={rename}><Pencil /> Rename</OriginMenuItem>
    <OriginMenuSeparator />
    <OriginMenuItem variant="destructive" onSelect={remove}><Trash2 /> Delete</OriginMenuItem>
  </OriginMenuContent>
</OriginMenu>
```

| Part | Props |
| --- | --- |
| `OriginMenu` | `open`, `defaultOpen`, `onOpenChange`, `className` |
| `OriginMenuTrigger` | `<button>` props |
| `OriginMenuContent` | `side` (`"bottom"`), `align` (`"start"`), `sideOffset` (`6`), `avoidCollisions` (`true`) |
| `OriginMenuItem` | `onSelect`, `disabled`, `keepOpen`, `variant` (`"default" \| "destructive"`) |

Gotchas: the content is absolutely positioned inside the `OriginMenu` wrapper (no portal), so an ancestor with `overflow: hidden` clips it: give that ancestor room or move the menu out. Use `onSelect`, not `onClick`, on items so keyboard selection works.
