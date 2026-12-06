<script lang="ts">
  import { Checkbox } from 'bits-ui'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = {
    checked?: boolean
    indeterminate?: boolean
    disabled?: boolean
    name?: string
    value?: string
    class?: string
    onCheckedChange?: (checked: boolean) => void
  }

  let {
    checked = $bindable(false),
    indeterminate = false,
    disabled = false,
    name,
    value,
    class: className = '',
    onCheckedChange,
  }: Props = $props()

  const cap = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.4,
    optics: { shadow: 0.7, refraction: 0.9 },
    swell: false,
    pull: false,
  })
</script>

<Checkbox.Root
  bind:checked
  {indeterminate}
  {disabled}
  {name}
  {value}
  onCheckedChange={(next) => onCheckedChange?.(next)}
  class="relative inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-white/40 bg-white/10 text-white shadow-sm outline-none select-none data-[state=checked]:border-sky-400 data-[state=checked]:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 {className}"
>
  {#snippet children({ checked: isChecked, indeterminate: isIndeterminate })}
    <span class="absolute inset-0 rounded-md" use:glassSurface={cap} aria-hidden="true"></span>
    <span class="relative z-10 flex items-center justify-center">
      {#if isIndeterminate}
        <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 8h8" /></svg>
      {:else if isChecked}
        <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5" /></svg>
      {/if}
    </span>
  {/snippet}
</Checkbox.Root>
