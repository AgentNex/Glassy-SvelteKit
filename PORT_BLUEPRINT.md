# Liquid Glass → Svelte 5 port: architecture blueprint

Source audited: `bilalgursen/liquid-glass` @ `e02835c` (2026-12-06), MIT,
Copyright (c) 2026 Bilal Abdullah Gürşen. Reference clone lives in
`.ref/liquid-glass` (gitignored, deleted before delivery).

## 0. What the original actually is

- A React 19 + TanStack Start docs site whose reusable kit is one folder:
  `src/components/liquid-glass/` (≈19k LOC across 40 files). The site chrome
  is shadcn/Radix and is *not* part of the kit.
- The glass is drawn by **one shared WebGL2 context** (`engine.ts`). Every
  surface gets its own 2D `<canvas>`; the engine renders into the shared GL
  canvas and copies the pixels into that surface canvas. One context for the
  whole page, so N glass surfaces never hit the browser's context limit.
- Behaviour comes from `@ui-sdk/react` (UI SDK, beta) wherever it has the
  primitive. The glass is only the visual layer.
- Components are shipped as **copyable source files**, not an npm package.
  There is no provider component and no React context around the engine:
  `getGlassEngine()` is a module-level singleton created on first client use.
- A second, independent renderer exists for the three form controls
  (`controls/glass/runtime.ts`), kept separate on purpose.

## 1. Pure framework-agnostic core (port nearly verbatim)

These files are plain TS / DOM / WebGL2 with no React. They are the heart of
the port and should keep their constants and GLSL statement-for-statement.

| File | LOC | Role |
| --- | --- | --- |
| `engine.ts` | 3185 | Shared WebGL2 renderer, `VERTEX`/`FRAGMENT` GLSL, `GlassLens`/`GlassView`/`GlassEngine` types, `stepSpring`, `GLOW`, `LIGHT`, `MIRROR`, `PULL`, `COHESION`, `BUD`, `GOOEY`, `MORPH`, `MENU`, `SPRINGS`, tempo, colour resolving, idle sleep/wake loop, cohesion solver, pointer light, press flash, pull physics, frost pre-pass, layer/texture cache. |
| `dom-snapshot.ts` | 846 | Paints a DOM subtree into Canvas2D at screen position (backgrounds, gradients, rounded borders, text, inline SVG, canvas/img/video with object-fit, backdrop blur, CSS paint order). `drawDom()` and `drawAround()`. |
| `glass-gather.ts` | 601 | Page-lean effect used by toasts/sweep; own WebGL2 context, `leanPage`, `gatherPage`, `pullPage`. |
| `glass-wave-model.ts` | 652 | Jakub Antalik's Distortion Waves timeline/model (MIT notice included). Palette, wave front, particles, easing. |
| `glass-wave-renderer.ts` | 952 | WebGL renderer for the wave. |
| `glass-sweep.ts` | 1632 | `sweepPage()` page transition inside a View Transition: lean, strike, ripple, wave, `look: 'band'` fallback, own CSS and context. |
| `controls/glass/runtime.ts` | 878 | Second shared WebGL2 renderer for Switch / Checkbox / RangeSlider, ported from three.js; its `FRAGMENT` is intentionally kept statement-for-statement. |
| `controls/glass/draw.ts` | 109 | Canvas2D helpers (track, label, icon, optics scaling). |
| `controls/glass/physics.ts` | 151 | Springs, `pressedLens`, slider optics. |
| `controls/glass/tokens.ts` | 46 | Light/dark colour tokens + `hexToRgb`. |
| `controls/glass/refractionMap.ts` | 93 | Baked feDisplacementMap PNG for CSS backdrop-filter fallback. |

The GLSL is the look: `FRAGMENT` in `engine.ts` (lines 894–1594) does shape SDF
melting, bevel height field, refraction/magnification/dispersion, radial bend,
bezier bend, frosted 32-tap golden-angle blur, frost pre-pass, mirror/rim light,
inner shading, caustic, glow, pointer light, cohesion blending. Do not rewrite
or "simplify" it.

## 2. React-coupled glue to replace with Svelte 5

Everything below is behaviour/lifecycle only; none of it defines the pixels.

- **Engine registration hook**: `glass-layer.tsx` owns a `GlassView`, reads the
  host with `ResizeObserver` / `IntersectionObserver` / `MutationObserver`,
  listens to pointer/scroll, and tears down. → Svelte action/attachment
  `src/lib/engine/surface.svelte.ts`.
- **React hooks to replace**: `useEffect`, `useLayoutEffect`, `useRef`,
  `useState`, `useId`, `useSyncExternalStore`, `useContext`, `useMemo`.
  Rune equivalents: `$state`, `$derived`, `$effect`, `$props`, `$bindable`.
- **Contexts**: `GlassPopupContext` (`glass-popup.tsx`), `GlassContext` and
  `StepsContext` (`glass-accordion.tsx`), `GlassContext` and `Reaching`
  (`glass-toast.tsx`), `GroupContext`/`Bar` (`glass-button-group.tsx`),
  `Parts`/`Modal` (`glass-dialog.tsx`), `OverContext`
  (`glass-dropdown-menu.tsx`). → Svelte context + snippets, or module-level
  stores where the original is a singleton.
- **Portal**: `createPortal` in `glass-toast.tsx` (line 410). → `{@render ...}`
  into a portal target / `bits-ui` portal.
- **Behavior primitives** (`@ui-sdk/react/*`) → `bits-ui`:

  | Original | bits-ui / native |
  | --- | --- |
  | Button | `<button>` + bits-ui patterns |
  | SegmentedControl | Tabs / ToggleGroup |
  | Slider | Slider |
  | Switch | Switch |
  | Checkbox | Checkbox |
  | Select | Select |
  | Menu / DropdownMenu | DropdownMenu / Menu |
  | Popover | Popover |
  | Dialog / AlertDialog | Dialog / AlertDialog |
  | Accordion | Accordion |
  | Toast | Toast (or a small store + portal) |
  | Command (Search) | Command-like listbox (bits-ui Combobox/Command) |
  | Toolbar (ButtonGroup) | Toolbar pattern |

- **Tempo store**: `setGlassTempo` / `onGlassTempo` / `TEMPO_CSS` are already
  framework-free; expose them through a Svelte rune store and optional
  `<GlassProvider>` (provider is a port addition: the original needs none).

## 3. CSS fallback & accessibility layer

- The host keeps its own CSS look until the first glass frame is drawn; then
  `data-glass-ready` is set and the host's background, border, shadow and
  backdrop-filter are overridden (`GLASS_CSS`, `glass-layer.tsx:286`).
- Without WebGL2, or when the context is lost, `lens()` returns `null` /
  `view.lost()` clears `data-glass-ready`: the plain CSS surface stays.
  `refractionMap.ts` provides the CSS `backdrop-filter` refraction fallback.
- `[data-glass-fallback]` content is hidden only once glass is ready
  (`glass-badge.tsx`, marquee text).
- `prefers-reduced-motion`: the engine freezes springs at their target
  (`reduced.matches` → `still`), and components switch to opacity-only /
  `motion-reduce:` transitions. `sweepPage` refuses to run.
- Accessibility comes from the behaviour primitive (focus trap, ARIA, keyboard,
  form bindings); the canvas is `aria-hidden` and takes no pointer events.
  Press light also responds to Space/Enter on the focused control.
- SSR: the original is client-only (`'use client'`, `getGlassEngine()` returns
  `null` when `window` is undefined). The port must render the CSS fallback
  during SSR and initialise GPU work only in `$effect`/`onMount`.

## 4. Component inventory and requested-name mapping

Original exports (`index.ts`): GlassButton, GlassActionButton, GlassTabs,
GlassBadge, GlassSlideToConfirm, GlassCard, GlassButtonGroup (+Item/Separator/
Text), GlassLens, GlassPopup family, GlassLayer/GlassStyles/GlassSwap/
GlassReveal, GlassDropdownMenu, GlassPopover, GlassMenu, GlassDialog,
GlassAccordion, GlassToaster/toast, GlassSearch, GlassSelect, sweepPage,
controls (RangeSlider, Switch, Checkbox, not exported from index).

Requested Svelte names map as follows:

| Requested | Original |
| --- | --- |
| GlassProvider | *new*: styles + tempo context (original has none) |
| GlassButton | GlassButton |
| GlassCard | GlassCard |
| GlassTabs | GlassTabs (+ GlassLens) |
| GlassActionButton | GlassActionButton |
| GlassBadge | GlassBadge |
| GlassSlideToConfirm | GlassSlideToConfirm |
| GlassSwitch | controls/Switch |
| GlassSlider | controls/RangeSlider |
| GlassCheckbox | controls/Checkbox |
| GlassButtonGroup | GlassButtonGroup |
| GlassDropdownMenu | GlassDropdownMenu |
| GlassPopover | GlassPopover |
| GlassMenu | GlassMenu |
| GlassDialog | GlassDialog |
| GlassSelect | GlassSelect |
| GlassSearch | GlassSearch |
| GlassAccordion | GlassAccordion |
| GlassToaster | GlassToaster + toast() |
| sweepPage | sweepPage |

## 5. Svelte 5 target architecture

```
src/lib/
  engine/
    engine.ts            # ported verbatim core
    dom-snapshot.ts
    physics.ts           # stepSpring + SPRINGS re-export
    surface.svelte.ts    # action/attachment: register/unregister a GlassView
    tempo.svelte.ts      # rune store over setGlassTempo/onGlassTempo
  sweep/
    gather.ts  wave-model.ts  wave-renderer.ts  sweep.ts
  controls/
    runtime.ts  draw.ts  physics.ts  tokens.ts  refraction-map.ts
  components/
    glass-provider.svelte
    glass-button.svelte
    ... one folder/file per component, bits-ui based
  index.ts
  style.css              # @source "./"; tokens + GLASS_CSS, no preflight
```

Rules for the port:

- `surface.svelte.ts` is the only place that talks to the engine. It registers
  on mount, cleans up `ResizeObserver`, `IntersectionObserver`,
  `MutationObserver`, pointer/scroll listeners and the canvas on destroy.
- Engine singleton is created lazily on the client; never at module top level.
- All shader constants, spring values and GLSL are copied unchanged.
- Every component renders its CSS fallback first, then upgrades.
- `style.css` uses Tailwind v4 `@source "./";` and does **not** re-import
  preflight. `package.json` gets `"sideEffects": ["**/*.css"]`.
- `@sveltejs/package` builds `dist/` with `.d.ts`; `exports` maps `.` and
  `./style.css`.

## 6. Licence

Keep the upstream MIT notice verbatim in `LICENSE`, including the copyright
line for Bilal Abdullah Gürşen. The wave shader/timeline and the bezel optics
carry their own MIT attributions in source comments (Jakub Antalik, Glisse,
Liquid Glass Studio, Glass HQ); preserve those comments in the ported files.

## 7. Port order

1. Core engine + `surface.svelte.ts` + GlassProvider + CSS fallback;
   GlassButton, GlassCard, GlassTabs; demo route; `svelte-check` + build.
2. Physics controls: ActionButton, Badge, SlideToConfirm, Switch, Slider,
   Checkbox, ButtonGroup.
3. Overlays/portals: DropdownMenu, Popover, Menu, Dialog, Select, Search,
   Accordion, Toaster, sweepPage.
4. Packaging, README, remove `.ref/`.
