<script lang="ts">
  import type { Snippet } from 'svelte'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassButtonGroupSize = 'sm' | 'md' | 'lg'
  export type GlassButtonGroupOrientation = 'horizontal' | 'vertical'

  type Props = {
    size?: GlassButtonGroupSize
    orientation?: GlassButtonGroupOrientation
    class?: string
    children?: Snippet
  }

  let { size = 'md', orientation = 'horizontal', class: className = '', children }: Props = $props()

  const surface = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.5,
    optics: { shadow: 0.8 },
    swell: true,
    pull: true,
  })
</script>

<div
  role="toolbar"
  aria-orientation={orientation}
  data-size={size}
  class="relative inline-flex items-center rounded-full border border-white/25 bg-white/10 p-1 shadow-sm backdrop-blur-md {orientation === 'vertical'
    ? 'flex-col'
    : ''} {className}"
  use:glassSurface={surface}
>
  {@render children?.()}
</div>
