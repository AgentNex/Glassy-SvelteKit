<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type SegmentedControlItem = { value: string; label: string; disabled?: boolean }

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'onchange'> & {
    items: SegmentedControlItem[]
    value?: string | null
    onValueChange?: (value: string) => void
    size?: 'sm' | 'md' | 'lg'
  }

  let { items, value = $bindable(items[0]?.value ?? null), onValueChange, size, class: className, ...rest }: Props = $props()

  let root: HTMLDivElement
  let thumb = $state({ x: 0, w: 0, ready: false })

  const index = $derived(Math.max(0, items.findIndex((item) => item.value === value)))

  $effect(() => {
    const el = root
    index
    if (!el) return
    const measure = () => {
      const buttons = el.querySelectorAll<HTMLElement>('.lg-segmented-label')
      const button = buttons[index] ?? buttons[0]
      if (!button) return
      thumb = { x: button.offsetLeft, w: button.offsetWidth, ready: true }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  })

  function choose(next: string) {
    value = next
    onValueChange?.(next)
  }

  function onKeydown(event: KeyboardEvent) {
    const usable = items.filter((item) => !item.disabled)
    if (!usable.length) return
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    const at = usable.findIndex((item) => item.value === value)
    let next = at
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = usable.length - 1
    else next = at + (event.key === 'ArrowRight' ? 1 : -1)
    next = (next + usable.length) % usable.length
    event.preventDefault()
    choose(usable[next].value)
    root.querySelector<HTMLElement>(`[data-value="${CSS.escape(usable[next].value)}"]`)?.focus()
  }
</script>

<div bind:this={root} class="lg-segmented {className ?? ''}" role="radiogroup" data-size={size} onkeydown={onKeydown} use:glass={{ class: 'lg-segmented-glass' }} {...rest}>
  {#if thumb.ready}
    <span class="lg-segmented-thumb" aria-hidden="true" style="transform: translateX({thumb.x}px); width: {thumb.w}px"></span>
  {/if}
  {#each items as item (item.value)}
    <button
      type="button"
      role="radio"
      class="lg-segmented-label"
      data-value={item.value}
      data-selected={value === item.value ? '' : undefined}
      aria-checked={value === item.value}
      tabindex={value === item.value ? 0 : -1}
      disabled={item.disabled}
      onclick={() => choose(item.value)}
    >
      {item.label}
    </button>
  {/each}
</div>
