<script lang="ts">
  import { Dialog } from 'bits-ui'
  import type { Snippet } from 'svelte'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = {
    open?: boolean
    trigger?: Snippet
    title?: string
    description?: string
    children?: Snippet
    class?: string
  }

  let { open = $bindable(false), trigger, title = 'Dialog', description, children, class: className = '' }: Props = $props()

  const panel = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.5,
    blur: 22,
    optics: { shadowFlush: true, shadow: 1.2 },
    swell: false,
    pull: false,
  })
</script>

<Dialog.Root bind:open>
  <Dialog.Trigger class="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
    {@render trigger?.()}
  </Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm data-[state=closed]:opacity-0 data-[state=open]:opacity-100" />
    <Dialog.Content
      class="fixed top-1/2 left-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 -translate-y-1/2 outline-none"
    >
      <div class="rounded-3xl border border-white/30 bg-white/20 p-6 text-foreground shadow-2xl backdrop-blur-2xl {className}" use:glassSurface={panel}>
        <Dialog.Title class="text-lg font-semibold">{title}</Dialog.Title>
        {#if description}
          <Dialog.Description class="mt-1 text-sm text-muted-foreground">{description}</Dialog.Description>
        {/if}
        <div class="mt-4">
          {@render children?.()}
        </div>
        <Dialog.Close class="mt-6 inline-flex h-9 items-center rounded-full border border-white/30 bg-white/20 px-4 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Close
        </Dialog.Close>
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
