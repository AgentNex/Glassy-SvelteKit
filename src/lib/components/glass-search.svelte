<script lang="ts">
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassSearchItem = { value: string; label: string; hint?: string }

  type Props = {
    items?: GlassSearchItem[]
    value?: string
    placeholder?: string
    class?: string
    onSelect?: (item: GlassSearchItem) => void
  }

  let { items = [], value = $bindable(''), placeholder = 'Search…', class: className = '', onSelect }: Props = $props()

  const matches = $derived(
    value.trim()
      ? items.filter((item) => item.label.toLowerCase().includes(value.trim().toLowerCase()))
      : items.slice(0, 6),
  )

  const field = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.45,
    optics: { shadow: 0.8, refraction: 1.1 },
    swell: false,
    pull: false,
  })

  const results = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.55,
    blur: 18,
    optics: { shadowFlush: true, shadow: 1 },
    swell: false,
    pull: false,
  })

  function choose(item: GlassSearchItem) {
    onSelect?.(item)
    value = item.label
  }
</script>

<div class="relative w-full {className}">
  <div class="relative flex h-12 items-center gap-3 rounded-full border border-white/30 bg-white/15 px-4 backdrop-blur-md" use:glassSurface={field}>
    <svg viewBox="0 0 16 16" class="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
    <input
      bind:value
      {placeholder}
      class="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      aria-label={placeholder}
    />
  </div>
  {#if matches.length}
    <div class="mt-2 overflow-hidden rounded-2xl border border-white/25 bg-white/15 p-1.5 backdrop-blur-xl" use:glassSurface={results}>
      {#each matches as item (item.value)}
        <button
          type="button"
          onclick={() => choose(item)}
          class="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm outline-none hover:bg-white/20 focus-visible:bg-white/20"
        >
          <span>{item.label}</span>
          {#if item.hint}<span class="text-xs text-muted-foreground">{item.hint}</span>{/if}
        </button>
      {/each}
    </div>
  {:else if value.trim()}
    <p class="px-3 py-2 text-sm text-muted-foreground">No results</p>
  {/if}
</div>
