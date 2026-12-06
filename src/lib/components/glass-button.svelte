<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { glassSurface, type GlassOptics, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl'

  type Props = HTMLButtonAttributes & {
    /** `clear`: transparent glass that bends the page behind it. `tinted`: the host's own fill. */
    material?: 'clear' | 'tinted'
    size?: GlassButtonSize
    /** Clear glass: how much of the tint covers the backdrop (0 = invisible, 1 = solid). */
    tint?: number
    /** Clear glass: frost the backdrop with a blur of this many px. */
    blur?: number
    optics?: GlassOptics
    children?: Snippet
  }

  let {
    children,
    material = 'clear',
    size = 'md',
    tint = 0.6,
    blur = 0,
    optics,
    class: className = '',
    disabled = false,
    type = 'button',
    ...rest
  }: Props = $props()

  const sizes: Record<GlassButtonSize, string> = {
    sm: 'h-9 px-4 text-[13px]',
    md: 'h-10 px-5 text-sm',
    lg: 'h-12 px-6 text-[15px]',
    xl: 'h-14 px-7 text-base',
  }

  const surface = $derived<GlassSurfaceOptions>({
    material,
    tint,
    blur,
    optics,
    swell: true,
    pull: true,
    disabled: disabled ?? false,
  })

  const look = $derived(
    material === 'clear'
      ? 'border border-white/30 bg-white/15 text-foreground shadow-sm backdrop-blur-md'
      : 'border border-black/5 bg-foreground text-white shadow-sm',
  )
</script>

<button
  {type}
  {disabled}
  class="relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap outline-none select-none transition-[background-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100 {sizes[size]} {look} {className}"
  use:glassSurface={surface}
  {...rest}
>
  {@render children?.()}
</button>
