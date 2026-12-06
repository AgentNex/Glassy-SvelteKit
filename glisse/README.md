# Glisse for Svelte

Apple's Liquid Glass for **Svelte 5** and **SvelteKit**: SVG displacement, RGB
chromatic dispersion, `data-glisse-backdrop` mirroring and spring physics.
TypeScript, zero runtime dependencies, no Tailwind requirement.

A native port of [glisse](https://github.com/0kzh/glisse) (MIT, Copyright
(c) 2026 Kelvin Zhang). The optical core (lens math, SVG filter generation,
drawn WebGL fallback, media optics, springs) is kept as upstream; the React
layer is replaced with Svelte 5 runes and actions.

## Install

```sh
npm install glisse-svelte
```

Import the stylesheet once (SvelteKit: in `+layout.svelte` or `app.css`):

```svelte
<script lang="ts">
  import 'glisse-svelte/styles.css'
</script>
```

There is no provider: import a component and render it.

```svelte
<script lang="ts">
  import { Button, Glass, Switch } from 'glisse-svelte'
  let on = $state(true)
</script>

<Button>Press</Button>
<Switch bind:checked={on} />
<Glass variant="clear" interactive>…</Glass>
```

## Bending a backdrop

Chromium bends the live backdrop automatically. On Safari and Firefox, mark the
content behind the glass:

```svelte
<div data-glisse-backdrop>
  <!-- a picture, a gradient, anything -->
</div>
<Button>Glass over it</Button>
```

Without marked content, non-Chromium browsers fall back to frost plus a lit rim.

## The set

Material: `Glass`. Controls: `Button`, `Switch`, `Slider`, `Progress`,
`Spinner`, `Input`, `SearchField`, `Checkbox`, `RadioGroup`,
`SegmentedControl`, `Stepper`, `Combobox`, `Select`. Navigation and layout:
`TabBar`, `Toolbar`, `ToolbarTitle`, `ScrollArea`, `Sidebar` and its parts,
`SidebarTrigger`, `useSidebar`. Overlays: `Menu`, `ContextMenu`, `Dialog`,
`Modal`, `Sheet`.

## The core

The optical engine is framework-free and exported from `glisse-svelte/core`
(also `./core` in `src/lib`):

```ts
import { createLens, createSpring, refract, findBackdrop } from 'glisse-svelte/core'
```

`glass` is also a Svelte action: `use:glass={{ variant: 'clear', interactive: true }}`.

## SSR

Every component renders its plain markup during SSR; the lens, observers and
springs start only after mount. Filter ids come from `$props.id()`, so
hydration matches. `prefers-reduced-motion` settles springs at once.

## Develop

```sh
npm install
npm run dev      # demo
npm run check    # svelte-check
npm run test     # vitest
npm run build    # SvelteKit demo build
npm run package  # svelte-package → dist/
```

## Credits and licence

Glisse is by **Kelvin Zhang**: [github.com/0kzh/glisse](https://github.com/0kzh/glisse).
This Svelte port was made from a fork of that repository; all credit for the
original design, optics and physics is his.

MIT. The upstream MIT notice is kept verbatim in `LICENSE`:

> Copyright (c) 2026 Kelvin Zhang
