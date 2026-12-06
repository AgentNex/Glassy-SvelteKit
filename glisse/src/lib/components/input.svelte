<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  type Props = Omit<HTMLInputAttributes, 'value' | 'oninput' | 'size'> & {
    value?: string
    onValueChange?: (value: string) => void
    /** Shown before the text, such as a person or envelope glyph. */
    icon?: Snippet
    /** Shown after the text, at the field's far end. */
    trailing?: Snippet
    /** Whether it has a button that clears it, once it has text. */
    clearable?: boolean
    /** Its height: `sm` 28, `md` 32 or `lg` 40 px. */
    size?: 'sm' | 'md' | 'lg'
  }

  let {
    value = $bindable(''),
    onValueChange,
    icon,
    trailing,
    clearable = false,
    size,
    class: className,
    disabled,
    placeholder,
    ...rest
  }: Props = $props()

  function onInput(event: Event) {
    value = (event.currentTarget as HTMLInputElement).value
    onValueChange?.(value)
  }

  function clear() {
    value = ''
    onValueChange?.('')
  }
</script>

<div class="lg-input {className ?? ''}" data-size={size} data-disabled={disabled ? '' : undefined} use:glass={{ class: 'lg-input-glass' }}>
  {#if icon}
    <span class="lg-input-icon" aria-hidden="true">{@render icon()}</span>
  {/if}
  <input bind:value {placeholder} {disabled} oninput={onInput} {...rest} />
  {#if value && clearable && !disabled}
    <button type="button" class="lg-input-clear" aria-label="Clear" onclick={clear}>
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 4 8 8M12 4l-8 8" /></svg>
    </button>
  {/if}
  {#if trailing}
    <span class="lg-input-trailing">{@render trailing()}</span>
  {/if}
</div>
