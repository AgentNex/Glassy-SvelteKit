<script lang="ts">
  import { Select } from 'bits-ui'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassSelectOption = { value: string; label: string; disabled?: boolean }

  type Props = {
    options: GlassSelectOption[]
    value?: string
    placeholder?: string
    disabled?: boolean
    class?: string
    onValueChange?: (value: string) => void
  }

  let { options, value = $bindable(''), placeholder = 'Select…', disabled = false, class: className = '', onValueChange }: Props = $props()

  const panel = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.55,
    blur: 18,
    optics: { shadowFlush: true, shadow: 1.1 },
    swell: false,
    pull: false,
  })
</script>

<Select.Root type="single" items={options} bind:value onValueChange={(next) => onValueChange?.(next)} {disabled}>
  <Select.Trigger
    class="inline-flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-white/30 bg-white/15 px-4 text-sm font-medium backdrop-blur-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 {className}"
  >
    <Select.Value {placeholder} />
    <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 6 4 4 4-4" /></svg>
  </Select.Trigger>
  <Select.Portal>
    <Select.Content class="z-50 min-w-[var(--bits-select-anchor-width)] outline-none">
      <div class="rounded-2xl border border-white/30 bg-white/20 p-1.5 shadow-xl backdrop-blur-xl" use:glassSurface={panel}>
        <Select.Viewport class="max-h-72 overflow-y-auto">
          {#each options as option (option.value)}
            <Select.Item
              value={option.value}
              label={option.label}
              disabled={option.disabled}
              class="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm outline-none select-none data-[highlighted]:bg-white/25 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40"
            >
              {#snippet children({ selected })}
                <span>{option.label}</span>
                {#if selected}<span class="text-xs">✓</span>{/if}
              {/snippet}
            </Select.Item>
          {/each}
        </Select.Viewport>
      </div>
    </Select.Content>
  </Select.Portal>
</Select.Root>
