<script lang="ts">
  import type { Snippet } from 'svelte'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = {
    children?: Snippet
    /** Seconds for one full pass of the flowing text. */
    speed?: number
    tint?: number
    class?: string
  }

  let { children, speed = 0.4, tint = 0.82, class: className = '' }: Props = $props()

  const duration = $derived(`${Math.max(2, 1 / Math.max(speed, 0.05)) * 4}s`)

  const surface = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint,
    optics: { shadow: 0.5, refraction: 0.7 },
    swell: false,
    pull: false,
  })
</script>

<span
  class="relative inline-flex h-7 max-w-56 items-center overflow-hidden rounded-full border border-white/35 bg-white/20 px-3 text-xs font-medium whitespace-nowrap text-foreground shadow-sm backdrop-blur-md {className}"
  use:glassSurface={surface}
>
  <span class="sr-only">{@render children?.()}</span>
  <span aria-hidden="true" class="flex w-max" data-glass-marquee style:--glass-marquee-duration={duration}>
    <span class="inline-flex items-center gap-2 pe-8">{@render children?.()}</span>
    <span class="inline-flex items-center gap-2 pe-8">{@render children?.()}</span>
    <span class="inline-flex items-center gap-2 pe-8">{@render children?.()}</span>
  </span>
  <span data-glass-fallback class="hidden"></span>
</span>
