<script lang="ts">
  import { Popover } from 'bits-ui'
  import type { Snippet } from 'svelte'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = {
    open?: boolean
    trigger?: Snippet
    children?: Snippet
    side?: 'top' | 'right' | 'bottom' | 'left'
    align?: 'start' | 'center' | 'end'
    class?: string
  }

  let { open = $bindable(false), trigger, children, side = 'bottom', align = 'center', class: className = '' }: Props = $props()

  const panel = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.5,
    blur: 16,
    optics: { shadowFlush: true, shadow: 1.1 },
    swell: false,
    pull: false,
  })
</script>

<Popover.Root bind:open>
  <Popover.Trigger class="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
    {@render trigger?.()}
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Content {side} {align} sideOffset={8} class="z-50 outline-none">
      <div class="w-72 rounded-2xl border border-white/30 bg-white/20 p-4 text-sm shadow-xl backdrop-blur-xl {className}" use:glassSurface={panel}>
        {@render children?.()}
        <Popover.Close class="mt-3 text-xs font-medium text-muted-foreground underline-offset-4 hover:underline">Close</Popover.Close>
      </div>
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>
