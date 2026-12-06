<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  type Props = Omit<HTMLAttributes<HTMLDialogElement>, 'title'> & {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    /** What it's for, in its top bar. Names the modal. */
    title?: Snippet
    /** A button in its top corner that closes it. Left out with `false`. */
    closeButton?: boolean
    /** What sits in its top corner, as a Done button does. */
    action?: Snippet
    /** The buttons along its bottom edge. */
    footer?: Snippet
    /** Whether Escape or a press outside closes it. */
    dismissible?: boolean
    /** The size of every control inside that sets none. */
    size?: 'sm' | 'md' | 'lg'
    children?: Snippet
    header?: Snippet
    body?: Snippet
    bar?: Snippet
    scroll?: Snippet
  }

  let {
    open = $bindable(false),
    onOpenChange,
    title,
    closeButton = true,
    action,
    footer,
    dismissible = true,
    size,
    children,
    header,
    body,
    bar,
    scroll,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  let dialog: HTMLDialogElement
  let pressedBackdrop = false

  $effect(() => {
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  })

  function close() {
    open = false
    onOpenChange?.(false)
  }

  function onCancel(event: Event) {
    if (!dismissible) {
      event.preventDefault()
      return
    }
    open = false
    onOpenChange?.(false)
  }

  function onPointerDown(event: PointerEvent) {
    pressedBackdrop = event.target === dialog
  }

  function onPointerUp(event: PointerEvent) {
    if (!dismissible || !pressedBackdrop) return
    pressedBackdrop = false
    if (event.target === dialog) close()
  }
</script>

<dialog
  bind:this={dialog}
  class="lg-modal {className ?? ''}"
  aria-labelledby={title ? `${uid}-title` : undefined}
  data-size={size}
  oncancel={onCancel}
  onpointerdown={onPointerDown}
  onpointerup={onPointerUp}
  {...rest}
>
  <div class="lg-modal-card" use:glass={{ class: 'lg-modal-glass' }}>
    <div class="lg-modal-bar">
      {#if title}
        <h2 class="lg-modal-title" id={`${uid}-title`}>{@render title()}</h2>
      {/if}
      {@render bar?.()}
      <div class="lg-modal-bar-actions">
        {@render action?.()}
        {#if closeButton}
          <button type="button" class="lg-modal-close" aria-label="Close" onclick={close}>
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 4 8 8M12 4l-8 8" /></svg>
          </button>
        {/if}
      </div>
    </div>
    {#if header}<div class="lg-modal-header">{@render header()}</div>{/if}
    <div class="lg-modal-scroll">
      <div class="lg-modal-body">
        {@render body?.()}
        {@render scroll?.()}
        {@render children?.()}
      </div>
    </div>
    {#if footer}<div class="lg-modal-footer">{@render footer()}</div>{/if}
  </div>
</dialog>
