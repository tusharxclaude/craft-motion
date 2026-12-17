# Contributing

## Layout

- `registry/default/ui/<name>.tsx`: the component, the file users receive.
- `registry/default/examples/<name>-demo.tsx`: its demo, rendered on the docs site and shipped as `<name>-demo`.
- `registry.json`: the shadcn registry manifest. The docs page reads titles and descriptions from it.
- `skills/craft-motion/`: the Agent Skill. `references/<name>.md` is each component's API doc. The site renders it on `/components/<name>` and pastes it into "Copy prompt", so it must list every prop.
- `components/site/playgrounds.tsx`: each component's playground (controls, live render, generated code).
- `public/r/`: built registry JSON. Generated; run `npm run registry:build`.

## Adding a transition

1. Write `registry/default/ui/<name>.tsx`. House rules:
   - `"use client"`, imports from `motion/react`, `cn` from `@/lib/utils`.
   - Controlled and uncontrolled state with an `on…Change` callback.
   - `useReducedMotion()` collapses the motion to an instant or opacity-only change.
   - Full keyboard support and correct ARIA roles.
   - Theme tokens only (`bg-primary`, `bg-muted`, …); `className` merged last.
   - Tuning constants named at the top of the file.
2. Add `registry/default/examples/<name>-demo.tsx` and register it in `components/site/demos.tsx`. Add a playground entry in `components/site/playgrounds.tsx` with controls for the main props.
3. Add both items to `registry.json` (copy an existing pair).
4. Add `skills/craft-motion/references/<name>.md`, a row in the SKILL.md table, the file in the `skill` item of `registry.json`, and a line in `public/llms.txt`.
5. `npm run typecheck && npm run build`, then check it in `npm run dev`, with reduced motion on and off.
