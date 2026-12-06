<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type TabBarItem = { value: string; label: string; icon?: Snippet; disabled?: boolean }

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'onchange'> & {
    items: TabBarItem[]
    value?: string | null
    onValueChange?: (value: string) => void
  }

  let { items, value = $bindable(items[0]?.value ?? null), onValueChange, class: className, ...rest }: Props = $props()

  let root: HTMLDivElement
  let lens = $state({ x: 0, w: 0, ready: false })
  const index = $derived(Math.max(0, items.findIndex((item) => item.value === value)))

  $effect(() => {
    const el = root
    index
    if (!el) return
    const measure = () => {
      const tabs = el.querySelectorAll<HTMLElement>('.lg-tab')
      const tab = tabs[index] ?? tabs[0]
      if (!tab) return
      lens = { x: tab.offsetLeft, w: tab.offsetWidth, ready: true }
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
    if (!usable.length || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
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

<div bind:this={root} class="lg-tab-bar {className ?? ''}" role="tablist" tabindex={-1} onkeydown={onKeydown}>
  <div class="lg-tab-bar-glass" use:glass={{ class: 'lg-tab-glass' }}>
    {#if lens.ready}
      <span class="lg-tab-lens" aria-hidden="true" style="transform: translateX({lens.x}px); width: {lens.w}px"></span>
    {/if}
    {#each items as item (item.value)}
      <button
        type="button"
        role="tab"
        class="lg-tab"
        data-value={item.value}
        data-selected={value === item.value ? '' : undefined}
        aria-selected={value === item.value}
        tabindex={value === item.value ? 0 : -1}
        disabled={item.disabled}
        onclick={() => choose(item.value)}
      >
        {#if item.icon}<span class="lg-tab-icon" aria-hidden="true">{@render item.icon()}</span>{/if}
        <span class="lg-tab-text">{item.label}</span>
      </button>
    {/each}
  </div>
</div>
