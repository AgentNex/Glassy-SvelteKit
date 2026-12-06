<script lang="ts">
  import { DropdownMenu } from 'bits-ui'
  import type { Snippet } from 'svelte'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassMenuEntry = {
    label: string
    onSelect?: () => void
    disabled?: boolean
    checked?: boolean
    separatorBefore?: boolean
    shortcut?: string
  }

  type Props = {
    items: GlassMenuEntry[]
    trigger?: Snippet
    side?: 'top' | 'right' | 'bottom' | 'left'
    align?: 'start' | 'center' | 'end'
    class?: string
  }

  let { items, trigger, side = 'bottom', align = 'start', class: className = '' }: Props = $props()

  const panel = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.55,
    blur: 18,
    optics: { shadowFlush: true, shadow: 1.1 },
    swell: false,
    pull: false,
  })
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger class="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
    {@render trigger?.()}
  </DropdownMenu.Trigger>
  <DropdownMenu.Portal>
    <DropdownMenu.Content {side} {align} sideOffset={8} class="z-50 min-w-56 outline-none">
      <div class="rounded-2xl border border-white/30 bg-white/20 p-1.5 shadow-xl backdrop-blur-xl {className}" use:glassSurface={panel}>
        {#each items as item, i (item.label + i)}
          {#if item.separatorBefore}<DropdownMenu.Separator class="my-1 h-px bg-white/25" />{/if}
          <DropdownMenu.Item
            disabled={item.disabled}
            onSelect={() => item.onSelect?.()}
            class="flex cursor-pointer items-center justify-between gap-6 rounded-xl px-3 py-2 text-sm outline-none select-none data-[highlighted]:bg-white/25 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40"
          >
            <span class="flex items-center gap-2">
              {#if item.checked !== undefined}
                <span class="inline-flex size-4 items-center justify-center">{item.checked ? '✓' : ''}</span>
              {/if}
              {item.label}
            </span>
            {#if item.shortcut}<span class="text-xs text-muted-foreground">{item.shortcut}</span>{/if}
          </DropdownMenu.Item>
        {/each}
      </div>
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
