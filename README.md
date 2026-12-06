# Glassy SvelteKit

Two Liquid Glass libraries for **Svelte 5** and **SvelteKit**, in one package,
installable with one command:

- **Liquid Glass** (`Glass*`): one shared WebGL2 engine for the whole page,
  refraction, spring physics, sweep transitions, bits-ui behaviour.
- **Glisse** (`Glass`, `Button`, `Switch`, …): Apple's Liquid Glass as SVG
  displacement with RGB chromatic dispersion, `data-glisse-backdrop`
  mirroring and spring physics. Zero runtime dependencies.

TypeScript, full SSR safety, no Tailwind requirement. Built on two MIT
originals, with thanks to Bilal Abdullah Gürşen ([Liquid
Glass](https://github.com/bilalgursen/liquid-glass)) and Kelvin Zhang
([Glisse](https://github.com/0kzh/glisse)).

```sh
npm install glassy-sveltekit
```

```css
/* app.css, or a +layout.svelte <style> */
@import 'glassy-sveltekit/style.css';   /* Liquid Glass */
@import 'glassy-sveltekit/glisse.css';  /* Glisse */
```

## Use

```svelte
<script lang="ts">
  import { GlassButton, GlassCard, Glass, Button, Switch } from 'glassy-sveltekit'
  let on = $state(true)
</script>

<GlassCard>
  <GlassButton>Liquid glass</GlassButton>
  <Button>Glisse</Button>
  <Switch bind:checked={on} />
</GlassCard>
```

Optional provider for tempo and shared styles:

```svelte
<GlassProvider>{@render children()}</GlassProvider>
```

### Bending a backdrop (Glisse)

Chromium bends the live backdrop automatically. On Safari and Firefox, mark the
content behind the glass with `data-glisse-backdrop`. Without it, those
browsers fall back to frost plus a lit rim.

```svelte
<div data-glisse-backdrop>…picture or gradient…</div>
<Button>Glass over it</Button>
```

## The set

**Liquid Glass**: `GlassProvider`, `GlassButton`, `GlassActionButton`,
`GlassTabs`, `GlassBadge`, `GlassSlideToConfirm`, `GlassCard`,
`GlassButtonGroup` (+ items), `GlassSwitch`, `GlassSlider`, `GlassCheckbox`,
`GlassPopover`, `GlassDropdownMenu`, `GlassMenu`, `GlassDialog`,
`GlassSelect`, `GlassSearch`, `GlassAccordion`, `GlassToaster` + `toast()`,
`sweepPage()`, and the `glassSurface` action.

**Glisse**: `Glass`, `Button`, `Switch`, `Slider`, `Progress`, `Spinner`,
`Input`, `SearchField`, `Checkbox`, `RadioGroup`, `SegmentedControl`,
`Stepper`, `Combobox`, `Select`, `TabBar`, `Toolbar`, `ToolbarTitle`,
`ScrollArea`, `Sidebar` + parts + `useSidebar`, `Menu`, `ContextMenu`,
`Dialog`, `Modal`, `Sheet`, and the `glass` action.

## SSR, fallback and motion

Every component renders its CSS surface during SSR; the glass engine, lenses,
observers and springs start only after hydration. Without WebGL2 (or with a
lost context) the CSS look stays. `prefers-reduced-motion: reduce` freezes or
skips motion. IDs come from Svelte's `$props.id()`, so hydration matches.

## Develop

```sh
npm install
npm run dev      # demo at http://localhost:5173 (Glisse demo at /glisse)
npm run check    # svelte-check
npm run build    # SvelteKit demo build
npm run package  # svelte-package → dist/
```

The Glisse source also lives in `glisse/` as its own standalone project.

## Credits and licence

This package is a Svelte 5 port that stands on two MIT-licensed originals. All
credit for the design, the optics and the physics goes to their authors, with
thanks:

- **Liquid Glass** by **Bilal Abdullah Gürşen**:
  [github.com/bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass).
  Its shared WebGL2 engine, GLSL shader, spring solver and sweep transition
  are the heart of the `Glass*` components (MIT).
- **Glisse** by **Kelvin Zhang**:
  [github.com/0kzh/glisse](https://github.com/0kzh/glisse). Its SVG
  displacement, RGB chromatic dispersion, `data-glisse-backdrop` mirroring and
  spring physics are the heart of the Glisse components (MIT). This port was
  made from a fork of that repository; the original is `0kzh/glisse`.

Both are **MIT**. The copyright notices are kept verbatim in
[`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE), as the licence requires:

> Copyright (c) 2026 Bilal Abdullah Gürşen
> Copyright (c) 2026 Kelvin Zhang

Everything added by this port (the Svelte 5 components, actions and bindings)
is released under the same MIT licence.
