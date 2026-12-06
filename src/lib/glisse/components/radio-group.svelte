<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type RadioGroupItem = { value: string; label: string; disabled?: boolean }

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'onchange'> & {
    items: RadioGroupItem[]
    value?: string | null
    onValueChange?: (value: string) => void
    name?: string
    disabled?: boolean
    orientation?: 'vertical' | 'horizontal'
  }

  let {
    items,
    value = $bindable(null),
    onValueChange,
    name = 'radio-group',
    disabled = false,
    orientation = 'vertical',
    class: className,
    ...rest
  }: Props = $props()

  let root: HTMLDivElement

  function choose(next: string) {
    if (disabled) return
    value = next
    onValueChange?.(next)
  }

  /** Arrow keys move the choice, as a radio group does. */
  function onKeydown(event: KeyboardEvent) {
    const keys = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
    if (!keys.includes(event.key) && event.key !== 'Home' && event.key !== 'End') return
    const usable = items.filter((item) => !item.disabled)
    if (!usable.length) return
    const index = usable.findIndex((item) => item.value === value)
    let next = index
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = usable.length - 1
    else next = index + (event.key === keys[1] ? 1 : -1)
    next = (next + usable.length) % usable.length
    event.preventDefault()
    choose(usable[next].value)
    root.querySelector<HTMLElement>(`[data-value="${CSS.escape(usable[next].value)}"]`)?.focus()
  }
</script>

<div
  bind:this={root}
  class="lg-radio-group {className ?? ''}"
  role="radiogroup"
  aria-orientation={orientation}
  onkeydown={onKeydown}
  {...rest}
>
  {#each items as item (item.value)}
    <button
      type="button"
      role="radio"
      class="lg-radio"
      data-value={item.value}
      data-checked={value === item.value ? '' : undefined}
      aria-checked={value === item.value}
      tabindex={value === item.value || (value === null && items[0]?.value === item.value) ? 0 : -1}
      disabled={disabled || item.disabled}
      onclick={() => choose(item.value)}
      use:glass={{ class: 'lg-radio-glass', interactive: true }}
    >
      <span class="lg-radio-dot" aria-hidden="true"></span>
      <span class="lg-radio-label">{item.label}</span>
      <input type="radio" class="sr-only" {name} value={item.value} checked={value === item.value} tabindex={-1} aria-hidden="true" />
    </button>
  {/each}
</div>
