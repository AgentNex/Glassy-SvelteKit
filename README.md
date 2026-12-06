# Liquid Glass for Svelte

Liquid glass components for **Svelte 5** and **SvelteKit**, drawn by one shared
WebGL2 engine that sleeps when nothing moves. TypeScript, Tailwind CSS v4,
headless behaviour from [bits-ui](https://bits-ui.com). No React, no wrapper
runtime, no Three.js.

A native port of [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)
(MIT, Copyright (c) 2026 Bilal Abdullah Gürşen). The GLSL shader, spring values
and the sweep engine are kept as they are upstream; the React layer is replaced
with Svelte 5 runes, snippets and actions.

## Install

**1. Add the package** (and Tailwind v4 if the app does not have it yet):

```sh
npm install liquid-glass-svelte
```

**2. Import the styles** once, after your Tailwind import:

```css
/* app.css */
@import 'tailwindcss';
@import 'liquid-glass-svelte/style.css';
```

Then wrap the app (optional, for tempo and the shared styles):

```svelte
<script lang="ts">
  import { GlassProvider } from 'liquid-glass-svelte'
  let { children } = $props()
</script>

<GlassProvider>
  {@render children()}
</GlassProvider>
```

## Use

```svelte
<script lang="ts">
  import { GlassButton, GlassCard, GlassTabs } from 'liquid-glass-svelte'
  let tab = $state('press')
</script>

<GlassButton>Get started</GlassButton>

<GlassCard>
  <GlassTabs
    items={[
      { value: 'press', label: 'Press' },
      { value: 'travel', label: 'Travel' },
    ]}
    bind:value={tab}
  />
</GlassCard>
```

### Copy-paste instead of npm

The whole library lives in `src/lib/`. Copy it into your project as
`src/lib/components/liquid-glass/` and import from there. Everything uses
relative imports, so it works without an alias. Keep `LICENSE` with the copy.

## Components

| Component | What it does |
| --- | --- |
| `GlassProvider` | Page tempo and the shared glass styles. |
| `GlassButton` | Clear or tinted glass button that swells under the pointer. |
| `GlassActionButton` | Async action: arrow droplet merges in, idle → pending → success. |
| `GlassTabs` | Segmented control with a travelling glass lens. |
| `GlassBadge` | Badge whose text flows through the glass. |
| `GlassSlideToConfirm` | Drag the glass thumb to the end to run one deliberate action. |
| `GlassCard` | Frosted card that holds content and bends what slides behind it. |
| `GlassButtonGroup` (+ `Item`, `Separator`, `Text`) | Related actions in one body of glass. |
| `GlassSwitch`, `GlassCheckbox`, `GlassSlider` | Form controls with glass knobs and caps. |
| `GlassPopover`, `GlassDropdownMenu`, `GlassMenu` | Portalled glass surfaces. |
| `GlassDialog` | Frosted pane over the page, with focus trapping. |
| `GlassSelect` | Select whose list is a body of glass. |
| `GlassSearch` | Search field with a glass result list. |
| `GlassAccordion` | Glass pills that open into cards. |
| `GlassToaster` + `toast()` | Toasts from anywhere. |
| `sweepPage()` | Turns the whole page behind a wave of colour. |

## SSR, fallback and motion

- Every component renders its CSS surface during SSR. The glass upgrades after
  hydration, inside the action, so there is no blank box and no hydration
  mismatch.
- Without WebGL2, or if the context is lost, the CSS look stays.
- `prefers-reduced-motion: reduce` freezes springs at their target and turns
  motion into opacity changes.
- The WebGL2 context is shared by every surface on the page; the loop stops
  completely when no spring moves, no surface is dirty and no light changes.

## Low-level API

```ts
import { glassSurface, lightGlass, pulseGlass, measureGlass } from 'liquid-glass-svelte'

// Svelte action
<div use:glassSurface={{ material: 'clear', tint: 0.5, blur: 12 }}>…</div>
```

`glassSurface` accepts `material`, `tint`, `blur`, `optics`, `backdrop`, `live`,
`slack`, `except`, `trigger`, `swell`, `pull`, `droplet`, `restHeight` and
`disabled`.

## Develop

```sh
npm install
npm run dev      # demo at http://localhost:5173
npm run check    # svelte-check
npm run build    # SvelteKit demo build
npm run package  # svelte-package → dist/
```

## Licence

MIT. This port keeps the upstream MIT notice:

> Copyright (c) 2026 Bilal Abdullah Gürşen

The wave shader and timeline are Jakub Antalik's Distortion Waves (MIT); the
bezel optics are from Glisse (MIT); the cohesion fusion is from Liquid Glass
Studio (MIT); the press light and pull motion are from Glass HQ's liquid-glass
(MIT). Their notices are kept in the source comments.
