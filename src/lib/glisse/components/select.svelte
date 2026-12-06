<script lang="ts">
  import type { HTMLSelectAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type SelectItem = { value: string; label: string; disabled?: boolean }

  type Props = Omit<HTMLSelectAttributes, 'value' | 'multiple' | 'size' | 'onchange'> & {
    items: SelectItem[]
    value?: string
    onValueChange?: (value: string) => void
    size?: 'sm' | 'md' | 'lg'
    style?: string
  }

  let { items, value = $bindable(''), onValueChange, size, class: className, style, disabled, ...rest }: Props = $props()

  let el: HTMLSelectElement

  $effect(() => {
    if (el && value !== undefined && el.value !== value) el.value = value
  })

  function onChange(event: Event) {
    value = (event.currentTarget as HTMLSelectElement).value
    onValueChange?.(value)
  }
</script>

<div class="lg-select {className ?? ''}" data-size={size} data-disabled={disabled ? '' : undefined} {style} use:glass={{ class: 'lg-select-glass' }}>
  <select bind:this={el} {disabled} onchange={onChange} {...rest}>
    {#each items as item (item.value)}
      <option value={item.value} disabled={item.disabled} selected={item.value === value}>{item.label}</option>
    {/each}
  </select>
  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
</div>
