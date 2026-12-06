<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type MenuItem = {
    /** What it says. */
    label?: string
    /** Runs when chosen. */
    onSelect?: () => void
    disabled?: boolean
    /** Draws a line above it. */
    separator?: boolean
    /** A glyph before the label. */
    icon?: Snippet
    /** A key shown at its far end. */
    shortcut?: string
    /** A checkmark, for a choice. */
    checked?: boolean
    /** Holds more entries, opened beside it. */
    items?: MenuItem[]
  }

  /** An entry: an item, or a line. */
  export type MenuEntry = MenuItem | 'separator'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
    items: MenuEntry[]
    icon?: Snippet
    align?: 'start' | 'end'
    children?: Snippet
  }

  let { items, icon, align = 'start', children, class: className, ...rest }: Props = $props()

  const uid = $props.id()
  let open = $state(false)
  let trigger = $state<HTMLButtonElement>()
  let surface = $state<HTMLDivElement>()
  let active = $state(-1)

  const entries = $derived(
    items.map((item, index) => ({ item, index })).filter((entry): entry is { item: MenuItem; index: number } => entry.item !== 'separator' && !entry.item.separator),
  )

  function focusAt(next: number) {
    const buttons = surface?.querySelectorAll<HTMLButtonElement>('[data-menu-item]')
    if (!buttons?.length) return
    const at = ((next % buttons.length) + buttons.length) % buttons.length
    active = at
    buttons[at].focus()
  }

  function onTriggerKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      open = true
      queueMicrotask(() => focusAt(0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      open = true
      queueMicrotask(() => focusAt(-1))
    } else if (event.key === 'Escape') {
      open = false
    }
  }

  function onSurfaceKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusAt(active + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusAt(active - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusAt(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusAt(-1)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      open = false
      trigger?.focus()
    }
  }

  $effect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (surface?.contains(target) || trigger?.contains(target)) return
      open = false
    }
    document.addEventListener('pointerdown', onPointer, true)
    return () => document.removeEventListener('pointerdown', onPointer, true)
  })

  function choose(item: MenuItem) {
    if (item.disabled) return
    if (item.items?.length) return
    item.onSelect?.()
    open = false
    trigger?.focus()
  }
</script>

<div class="lg-menu {className ?? ''}" {...rest}>
  {#if children}
    {@render children()}
  {:else}
    <button
      bind:this={trigger}
      type="button"
      class="lg-menu-trigger"
      aria-haspopup="menu"
      aria-expanded={open}
      onclick={() => (open = !open)}
      onkeydown={onTriggerKey}
      use:glass={{ class: 'lg-menu-trigger-glass', interactive: true }}
    >
      {#if icon}{@render icon()}{:else}<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.4" /><circle cx="8" cy="8" r="1.4" /><circle cx="13" cy="8" r="1.4" /></svg>{/if}
    </button>
  {/if}

  {#if open}
    <div
      bind:this={surface}
      class="lg-menu-card"
      role="menu"
      aria-labelledby={`${uid}-trigger`}
      tabindex={-1}
      data-align={align}
      onkeydown={onSurfaceKey}
      use:glass={{ class: 'lg-menu-glass' }}
    >
      <div class="lg-menu-content">
        {#each items as entry, index (index)}
          {#if entry === 'separator' || entry.separator}
            <div class="lg-menu-separator" role="separator"></div>
          {:else if !entry.items?.length}
            <button
              type="button"
              role="menuitem"
              class="lg-menu-item"
              data-menu-item
              data-checked={entry.checked ? '' : undefined}
              disabled={entry.disabled}
              onclick={() => choose(entry)}
            >
              {#if entry.checked}<span class="lg-menu-glyph" aria-hidden="true">✓</span>{:else if entry.icon}<span class="lg-menu-icon" aria-hidden="true">{@render entry.icon()}</span>{/if}
              <span class="lg-menu-label">{entry.label}</span>
              {#if entry.shortcut}<kbd class="lg-menu-shortcut">{entry.shortcut}</kbd>{/if}
            </button>
          {:else}
            <div class="lg-menu-group" role="group" aria-label={entry.label}>
              <span class="lg-menu-label">{entry.label}</span>
              {#each entry.items as sub, subIndex (subIndex)}
                <button type="button" role="menuitem" class="lg-menu-item" data-menu-item disabled={sub.disabled} onclick={() => choose(sub)}>
                  <span class="lg-menu-label">{sub.label}</span>
                  {#if sub.shortcut}<kbd class="lg-menu-shortcut">{sub.shortcut}</kbd>{/if}
                </button>
              {/each}
            </div>
          {/if}
        {/each}
      </div>
    </div>
  {/if}
</div>
