# Glisse → Svelte 5 port: architecture blueprint

Source audited: a fork (`AgentNex/glisse`) of the original
[`0kzh/glisse`](https://github.com/0kzh/glisse) @ `a692109`
(Release 1.0.2, 2026-12-01), MIT, Copyright (c) 2026 Kelvin Zhang.
Reference clone: `.ref/glisse`
(gitignored, removed before delivery). Upstream is a zero-runtime-dependency
React 18/19 library whose only peer deps are React and React DOM.

## 0. What the original is

- 42 source files, ~14.8k lines: 23 top-level components plus a `Glass`
  material primitive, a shared optics/lens engine, and one 4,072-line
  `styles.css`.
- No runtime dependencies. `lightningcss` is build-time only. React supplies
  the component model; the glass is plain DOM, SVG filters, CSS and WebGL2.
- Styles are injected once (`internal/styles.ts` prepends a `<style
  id="glisse-styles">` to `<head>`), and also shipped as `dist/styles.css`.
- The design is Apple's Liquid Glass: `regular` frosts, `clear` bends, and a
  default control glass sits between them. Every control is the same
  material with different CSS.

## 1. Pure framework-agnostic core (port with math intact)

| File | LOC | Role |
| --- | --- | --- |
| `internal/lens.ts` | 1222 | Lens geometry: rounded-rect SDF `distance`, `depthOf`, `lensMap`/`lensField` displacement fields, `shapeOf`, `tuning`, `whenIdle`/`whenShown`/`whenCalm`/`onPress`, `mask`, `createLens`, WebKit `boxUnits()` detection, `data-glisse-refraction` opt-out. |
| `internal/refraction.ts` | 1370 | `GLASS` lens options, rim-light maps (`rimMap`, `alongRimMap`), theme-change repaint, Chromium backdrop detection, `findBackdrop` + `data-glisse-backdrop` mirroring, Mutation/Resize observation, `useRefraction`, selection refraction, `kindOf`, `rehearsing`. |
| `internal/drawn.ts` | 1023 | WebKit fallback: paints the marked content to a canvas and bends it with a WebGL2 shader; `drawsLens()`, `createDrawnLens`. |
| `internal/optics.ts` | 874 | Glass over actual media (img/video/canvas): WebGL2 vertex/fragment shaders, bevel bend, seven-tap RGB chromatic dispersion, frost, saturation, tint; `finishOf`, `placed`, `drawsWhole`, `drawsGlass`, `bevel`, `createOpticLens`. |
| `internal/press.ts` | 234 | Pointer/finger press feel: grow, spring stiffness/damping, drag stretch along/across, pull after the pointer; `stretches`, `usePress` (React wrapper around framework-free physics). |
| `internal/spring.ts` | 121 | Damped harmonic oscillator (closed-form, three regimes), one shared RAF loop, `springing()`, `prefersReducedMotion()`, `createSpring`. |
| `internal/svg.ts` | 20 | One hidden `<svg><defs>` per page where every filter lives. |
| `internal/styles.ts` | 13 | Injects the stylesheet once, first in `<head>`. |
| `internal/controllable.ts`, `hold.ts`, `layout.ts`, `cx.ts` | 45 | Controlled/uncontrolled state, press-hold, layout effect helper, class join. |

The optical math and the SVG filter generation are the look. Keep constants,
shader source and the WebKit/Chromium branches as they are.

## 2. React-coupled glue to replace with Svelte 5

- Hooks across components: `useEffect`, `useLayoutEffect`, `useRef`,
  `useId`, `useImperativeHandle`, `useSyncExternalStore`, `useMemo`.
  Heaviest in `sidebar.tsx` (46), `combobox.tsx` (34), `context-menu.tsx`
  (28), `dialog.tsx` (20), `menu.tsx` (19), `sheet.tsx` (19),
  `switch.tsx` (19), `segments.tsx` (19).
- `forwardRef` + `useImperativeHandle` on Button, Switch, Slider, Stepper,
  Toolbar, Select, Modal, Sheet, Sidebar, ScrollArea, etc.
- Portals: `createPortal` in `sidebar.tsx` (trigger into a slot, tooltip to
  body) and `flushSync` for the mobile sidebar.
- `useId` in Modal, Sidebar, Sheet for ARIA wiring.
- Controlled/uncontrolled props (`value`/`defaultValue`/`onChange`) via
  `internal/controllable.ts`.
- Replace with `$props`, `$bindable`, `$state`, `$derived`, `$effect`,
  snippets and `{@render children?.()}`. Use `$props.id()` for ARIA ids so
  SSR and hydration agree. Portals become `{@render}` into a target node or
  a small `Portal` component using `$effect`.

## 3. Styling & cascade architecture

- `styles.css` is one self-contained sheet: theme tokens on
  `:where(:root, [data-theme="light"])` and `:where([data-theme="dark"])`,
  then the glass material, then each component's rules.
- Namespace already in place: classes `.lg-*`, custom properties `--lg-*`,
  attributes `data-variant`, `data-tint`, `data-interactive`, `data-drawn`,
  `data-rim`, `data-pressed`, plus `data-glisse-backdrop` and
  `data-glisse-refraction`. This does not collide with the sibling
  liquid-glass library (`data-glass-*`, no `lg-` prefix), so the port keeps
  `lg-`/`--lg-` exactly rather than renaming 4k lines and risking visual
  drift. New Svelte-only hooks use `glisse-` names.
- Zero-specificity fights: upstream uses `:where(...)` for tokens and
  attribute selectors for state. The port preserves that.
- Export `./styles.css` from `package.json` so SSR gets first paint. The
  runtime injection stays as an option (`injectStyles()`), but SvelteKit
  users can import the sheet once instead.

## 4. Component inventory (23 top-level)

Button, Checkbox, Combobox, ContextMenu, Dialog, Glass, Input, Menu, Modal
(+ ModalAction/Body/Close/Footer/Header/Title), Progress, Spinner,
RadioGroup, ScrollArea, SearchField, SegmentedControl, Select, Sheet,
Sidebar (+ 20 sub-components and `useSidebar`), Slider, Stepper, Switch,
TabBar, Toolbar (+ ToolbarTitle).

Key API shapes: `value`/`defaultValue`/`on*Change` controlled-uncontrolled
pairs on Checkbox, Combobox, Dialog, Input, Menu, Modal, RadioGroup,
SegmentedControl, Select, Sheet, Slider, Stepper, Switch, TabBar, Toolbar;
`items` arrays on Combobox, Menu, RadioGroup, Select, SegmentedControl,
TabBar, Toolbar, ContextMenu; `size: "sm" | "md" | "lg"` on Button,
Combobox, Input, SegmentedControl, Select; `variant: "glass" | "filled"` on
Button; `snapPoints` on Sheet; `collapsible` state on Sidebar.

## 5. Svelte 5 target architecture

```
src/lib/
  core/
    lens.ts  refraction.ts  drawn.ts  optics.ts
    press.svelte.ts  spring.ts  svg.ts  styles.ts
    glass.svelte.ts        # action/attachment: filter lifecycle + ResizeObserver
  components/
    glass.svelte  button.svelte  switch.svelte  ... one file per component
  styles/
    tokens.css  glass.css  components/*.css  styles.css
  index.ts
```

- `<Glass>` is both a component and `use:glass` / `{@attach glass(...)}`.
- Zero provider: every component initialises its own glass on mount.
- SSR: render plain markup with the CSS material; only `$effect`/`onMount`
  touches `window`, `document`, observers, `matchMedia`, RAF.
- Unique filter ids come from a per-instance counter or `$props.id()`, never
  `Math.random()` during SSR.
- Accessibility: port Glisse's own keyboard/ARIA logic. If a primitive is
  too costly to reproduce exactly, `bits-ui` is the only allowed fallback
  (Dialog, Menu, Select, Combobox, Sheet), never React.
- Slow paths (Safari/Firefox) stay: `data-glisse-backdrop` marked content is
  mirrored by the lens; without it, frost + lit rim; Chromium bends the live
  backdrop.

## 6. Packaging

`@sveltejs/package` → `dist/` with `.d.ts`. `exports`: `"."`, `"./styles.css"`,
`"./core"`. `sideEffects: ["**/*.css"]`. Peer dep `svelte ^5`. No Tailwind.

## 7. Verification plan

- `svelte-check` + `npm run build` after each milestone.
- Vitest for the pure math (lens field, spring, optics helpers).
- Demo route with a vivid image backdrop and live Size / Depth / Bend /
  Dispersion / Zoom / Frost controls.
- SSR reload and `prefers-reduced-motion` checks.

## 8. Licence

Keep MIT and `Copyright (c) 2026 Kelvin Zhang` verbatim in `LICENSE`, plus
the port's own line. Preserve in-source attributions (Aave web glass ideas,
Apple design references) as they appear.
