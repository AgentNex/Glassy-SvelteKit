<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  type Props = Omit<HTMLInputAttributes, 'type' | 'checked' | 'onchange'> & {
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
    /** Neither on nor off: some of what it stands for is on. */
    indeterminate?: boolean
  }

  let { checked = $bindable(false), onCheckedChange, indeterminate = false, class: className, disabled, ...rest }: Props = $props()

  let input: HTMLInputElement

  $effect(() => {
    if (input) input.indeterminate = indeterminate
  })

  function onChange(event: Event) {
    checked = (event.currentTarget as HTMLInputElement).checked
    onCheckedChange?.(checked)
  }
</script>

<label class="lg-checkbox {className ?? ''}" data-checked={checked ? '' : undefined} data-indeterminate={indeterminate ? '' : undefined}>
  <span class="lg-checkbox-box" use:glass={{ class: 'lg-checkbox-glass', interactive: true }}>
    <span class="lg-checkbox-mark" aria-hidden="true">
      {#if indeterminate}
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 8h8" /></svg>
      {:else if checked}
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5" /></svg>
      {/if}
    </span>
    <input bind:this={input} type="checkbox" {checked} {disabled} onchange={onChange} {...rest} />
  </span>
</label>
