<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'
  import type { MenuEntry, MenuItem } from './menu.svelte'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'aria-label'> & {
    items: MenuEntry[]
    'aria-label': string
    /** Leaves the area with the browser's own menu. */
    disabled?: boolean
    onOpenChange?: (open: boolean) => void
    children?: Snippet
  }

  let { items, 'aria-label': label, disabled = false, onOpenChange, children, class: className, ...rest }: Props = $props()

  let open = $state(false)
  let x = $state(0)
  let y = $state(0)
  let surface = $state<HTMLDivElement>()

  $effect(() => {
    onOpenChange?.(open)
  })

  $effect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (surface?.contains(event.target as Node)) return
      open = false
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      open = false
      area?.focus()
    }
    document.addEventListener('pointerdown', close, true)
    document.addEventListener('keydown', key, true)
    queueMicrotask(() => surface?.querySelector<HTMLButtonElement>('[data-menu-item]:not(:disabled)')?.focus())
    return () => {
      document.removeEventListener('pointerdown', close, true)
      document.removeEventListener('keydown', key, true)
    }
  })

  let area: HTMLDivElement

  function onContextMenu(event: MouseEvent) {
    if (disabled) return
    event.preventDefault()
    x = event.clientX
    y = event.clientY
    open = true
  }

  function onKeydown(event: KeyboardEvent) {
    if (disabled) return
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault()
      const box = area.getBoundingClientRect()
      x = box.left + box.width / 2
      y = box.top + box.height / 2
      open = true
    }
  }

  function choose(item: MenuItem) {
    if (item.disabled) return
    item.onSelect?.()
    open = false
  }
</script>

<div
  bind:this={area}
  class="lg-context-area {className ?? ''}"
  tabindex={0}
  role="button"
  aria-haspopup="menu"
  aria-label={label}
  oncontextmenu={onContextMenu}
  onkeydown={onKeydown}
  {...rest}
>
  {@render children?.()}
</div>

{#if open}
  <div bind:this={surface} class="lg-context-menu-card" role="menu" aria-label={label} style="left: {x}px; top: {y}px" use:glass={{ class: 'lg-context-menu-glass' }}>
    {#each items as entry, index (index)}
      {#if entry === 'separator' || entry.separator}
        <div class="lg-menu-separator" role="separator"></div>
      {:else if !entry.items?.length}
        <button type="button" role="menuitem" class="lg-menu-item" data-menu-item disabled={entry.disabled} onclick={() => choose(entry)}>
          <span class="lg-menu-label">{entry.label}</span>
          {#if entry.shortcut}<kbd class="lg-menu-shortcut">{entry.shortcut}</kbd>{/if}
        </button>
      {/if}
    {/each}
  </div>
{/if}
