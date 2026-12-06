<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'onchange'> & {
    value?: number
    min?: number
    max?: number
    step?: number
    onValueChange?: (value: number) => void
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
  }

  let { value = $bindable(0), min = -Infinity, max = Infinity, step = 1, onValueChange, disabled = false, size, class: className, ...rest }: Props = $props()

  const clamp = (n: number) => Math.min(max, Math.max(min, n))

  function set(next: number) {
    if (disabled) return
    value = clamp(next)
    onValueChange?.(value)
  }
</script>

<div class="lg-stepper {className ?? ''}" data-size={size} data-disabled={disabled ? '' : undefined} use:glass={{ class: 'lg-stepper-glass' }} {...rest}>
  <button type="button" class="lg-stepper-button" aria-label="Decrease" {disabled} onclick={() => set(value - step)}>−</button>
  <input
    class="lg-stepper-value"
    type="number"
    {min}
    {max}
    {step}
    {disabled}
    value={value}
    oninput={(event) => set(Number((event.currentTarget as HTMLInputElement).value))}
  />
  <button type="button" class="lg-stepper-button" aria-label="Increase" {disabled} onclick={() => set(value + step)}>+</button>
</div>
