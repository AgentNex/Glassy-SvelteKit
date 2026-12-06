<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type ComboboxItem = { value: string; label: string; disabled?: boolean; keywords?: string }

  type Props = Omit<HTMLInputAttributes, 'value' | 'oninput' | 'size'> & {
    items: ComboboxItem[]
    /** The chosen item's value, or null with none chosen. */
    value?: string | null
    /** What's typed in the field. */
    inputValue?: string
    onValueChange?: (value: string | null) => void
    onInputValueChange?: (text: string) => void
    /** Whether an item is listed for what's typed. Defaults to its label holding it, in either case. */
    filter?: (item: ComboboxItem, text: string) => boolean
    size?: 'sm' | 'md' | 'lg'
    /** What the list says when nothing matches. */
    empty?: Snippet
    icon?: Snippet
    class?: string
  }

  let {
    items,
    value = $bindable<string | null>(null),
    inputValue = $bindable(''),
    onValueChange,
    onInputValueChange,
    filter = (item, text) => `${item.label} ${item.keywords ?? ''}`.toLowerCase().includes(text.toLowerCase()),
    size,
    empty,
    icon,
    class: className,
    id,
    placeholder = 'Choose…',
    disabled,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const listId = $derived(`${id ?? uid}-list`)

  let open = $state(false)
  let active = $state(0)
  let field: HTMLInputElement

  const matching = $derived(inputValue.trim() ? items.filter((item) => filter(item, inputValue.trim())) : items)
  const chosen = $derived(items.find((item) => item.value === value) ?? null)

  $effect(() => {
    if (active >= matching.length) active = Math.max(0, matching.length - 1)
  })

  function choose(item: ComboboxItem) {
    if (item.disabled) return
    value = item.value
    inputValue = item.label
    onValueChange?.(item.value)
    onInputValueChange?.(item.label)
    open = false
    field?.focus()
  }

  function onInput(event: Event) {
    inputValue = (event.currentTarget as HTMLInputElement).value
    onInputValueChange?.(inputValue)
    open = true
    active = 0
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      open = true
      if (!matching.length) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      let next = (active + step + matching.length) % matching.length
      while (matching[next]?.disabled && next !== active) next = (next + step + matching.length) % matching.length
      active = next
    } else if (event.key === 'Enter' && open && matching[active]) {
      event.preventDefault()
      choose(matching[active])
    } else if (event.key === 'Escape') {
      open = false
    } else if (event.key === 'Home') {
      active = 0
    } else if (event.key === 'End') {
      active = Math.max(0, matching.length - 1)
    }
  }

  function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (next && (event.currentTarget as HTMLElement).contains(next)) return
    open = false
  }
</script>

<div class="lg-combobox {className ?? ''}" data-size={size} onfocusout={onFocusOut}>
  <div class="lg-combobox-field" use:glass={{ class: 'lg-combobox-glass' }}>
    {#if icon}<span class="lg-input-icon" aria-hidden="true">{@render icon()}</span>{/if}
    <input
      bind:this={field}
      bind:value={inputValue}
      role="combobox"
      aria-expanded={open}
      aria-controls={listId}
      aria-autocomplete="list"
      aria-activedescendant={open && matching[active] ? `${listId}-${active}` : undefined}
      autocomplete="off"
      {placeholder}
      {disabled}
      oninput={onInput}
      onkeydown={onKeydown}
      onfocus={() => (open = true)}
      {...rest}
    />
    <button type="button" class="lg-combobox-toggle" aria-label={open ? 'Close list' : 'Open list'} tabindex={-1} onclick={() => (open = !open)}>
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 6 4 4 4-4" /></svg>
    </button>
  </div>
  {#if open}
    <ul {id} class="lg-combobox-list" role="listbox">
      {#if matching.length}
        {#each matching as item, i (item.value)}
          <li
            id="{listId}-{i}"
            role="option"
            class="lg-combobox-option"
            aria-selected={value === item.value}
            aria-disabled={item.disabled || undefined}
            data-active={i === active ? '' : undefined}
            data-selected={value === item.value ? '' : undefined}
            onpointerdown={(event) => event.preventDefault()}
            onclick={() => choose(item)}
            onkeydown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                choose(item)
              }
            }}
            onpointerenter={() => (active = i)}
          >
            {item.label}
          </li>
        {/each}
      {:else}
        <li class="lg-combobox-empty">{empty ? '' : `No matches for “${inputValue}”`}{@render empty?.()}</li>
      {/if}
    </ul>
  {/if}
</div>
