<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glassSurface, type GlassOptics, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = HTMLAttributes<HTMLDivElement> & {
    material?: 'clear' | 'tinted'
    tint?: number
    blur?: number
    /** Repaint the backdrop every frame (animated content behind the glass). */
    live?: boolean
    optics?: GlassOptics
    children?: Snippet
  }

  let {
    children,
    material = 'clear',
    tint = 0.55,
    blur = 14,
    live = false,
    optics,
    class: className = '',
    ...rest
  }: Props = $props()

  const surface = $derived<GlassSurfaceOptions>({
    material,
    tint,
    blur,
    live,
    optics,
    swell: false,
    pull: false,
  })
</script>

<div
  class="relative overflow-hidden rounded-3xl border border-white/30 bg-white/10 p-6 text-foreground shadow-xl backdrop-blur-xl {className}"
  use:glassSurface={surface}
  {...rest}
>
  {@render children?.()}
</div>
