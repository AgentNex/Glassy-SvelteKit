<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import Input from './input.svelte'

  type Props = Omit<HTMLInputAttributes, 'value' | 'oninput' | 'size'> & {
    value?: string
    onValueChange?: (value: string) => void
    size?: 'sm' | 'md' | 'lg'
  }

  let { value = $bindable(''), onValueChange, size, placeholder = 'Search', ...rest }: Props = $props()
</script>

<Input bind:value {onValueChange} {size} {placeholder} clearable type="search" {...rest}>
  {#snippet icon()}
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
  {/snippet}
</Input>
