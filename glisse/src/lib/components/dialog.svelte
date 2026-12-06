<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  type Props = Omit<HTMLAttributes<HTMLDialogElement>, 'title'> & {
    /** Whether it's open, when controlled. */
    open?: boolean
    /** Called as it asks to open or close. */
    onOpenChange?: (open: boolean) => void
    /** What it asks or says, in a line. Names the dialog. */
    title?: Snippet
    /** More about it, under the title. */
    description?: Snippet
    /** The buttons along its bottom edge, the one to press last. */
    actions?: Snippet
    /** Whether Escape or a press outside closes it. */
    dismissible?: boolean
    children?: Snippet
  }

  let { open = $bindable(false), onOpenChange, title, description, actions, dismissible = true, children, class: className, ...rest }: Props = $props()

  const uid = $props.id()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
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
  class="lg-dialog {className ?? ''}"
  aria-labelledby={title ? titleId : undefined}
  aria-describedby={description ? descriptionId : undefined}
  oncancel={onCancel}
  onpointerdown={onPointerDown}
  onpointerup={onPointerUp}
  {...rest}
>
  <div class="lg-dialog-scrim" aria-hidden="true"></div>
  <div class="lg-dialog-card" use:glass={{ class: 'lg-dialog-glass', interactive: false }}>
    {#if title}
      <h2 class="lg-dialog-title" id={titleId}>{@render title()}</h2>
    {/if}
    {#if description}
      <p class="lg-dialog-description" id={descriptionId}>{@render description()}</p>
    {/if}
    <div class="lg-dialog-body">
      {@render children?.()}
    </div>
    {#if actions}
      <div class="lg-dialog-actions">{@render actions()}</div>
    {/if}
  </div>
</dialog>
