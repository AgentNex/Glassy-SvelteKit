<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type SheetSnapPoint = number | string

  type Props = Omit<HTMLAttributes<HTMLDialogElement>, 'title'> & {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    /** The heights it rests at, least first. */
    snapPoints?: SheetSnapPoint[]
    /** The snap point it rests at. */
    activeSnapPoint?: SheetSnapPoint | null
    setActiveSnapPoint?: (snapPoint: SheetSnapPoint | null) => void
    /** Whether a drag down, Escape or a press outside closes it. */
    dismissible?: boolean
    /** The snap point from which the page behind dims. */
    fadeFromIndex?: number
    /** Whether it shows a grabber along its top edge. */
    handle?: boolean
    /** Its name, centred in a bar along its top. */
    title?: Snippet
    closeButton?: boolean
    action?: Snippet
    /** Whether it spans the window's bottom edge. */
    fullWidth?: boolean
    children?: Snippet
  }

  let {
    open = $bindable(false),
    onOpenChange,
    snapPoints = [],
    activeSnapPoint = $bindable(null),
    setActiveSnapPoint,
    dismissible = true,
    fadeFromIndex,
    handle = true,
    title,
    closeButton = false,
    action,
    fullWidth = false,
    children,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  let dialog: HTMLDialogElement
  let drag = $state(0)
  let dragging = false
  let startY = 0
  let startSnap = 0

  const points = $derived(snapPoints.length ? snapPoints : ['auto'])
  const index = $derived(Math.max(0, points.findIndex((point) => point === activeSnapPoint)))

  const heightOf = (point: SheetSnapPoint) => (point === 'auto' ? 'auto' : typeof point === 'number' ? `${point}px` : point)

  const dimmed = $derived(
    fadeFromIndex === undefined
      ? index === points.length - 1
      : index >= fadeFromIndex,
  )

  $effect(() => {
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  })

  function close() {
    open = false
    onOpenChange?.(false)
  }

  function settle(next: number) {
    const at = Math.min(points.length - 1, Math.max(0, next))
    activeSnapPoint = points[at]
    setActiveSnapPoint?.(points[at])
  }

  function onDown(event: PointerEvent) {
    if (!dismissible && !snapPoints.length) return
    dragging = true
    startY = event.clientY
    startSnap = index
    ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
  }

  function onMove(event: PointerEvent) {
    if (!dragging) return
    drag = Math.max(0, event.clientY - startY)
  }

  function onUp() {
    if (!dragging) return
    dragging = false
    const moved = drag
    drag = 0
    if (moved > 90) {
      if (startSnap === 0 || !snapPoints.length) {
        if (dismissible) close()
        return
      }
      settle(startSnap - 1)
    } else settle(startSnap)
  }

  function onCancel(event: Event) {
    if (!dismissible) {
      event.preventDefault()
      return
    }
    open = false
    onOpenChange?.(false)
  }
</script>

<dialog
  bind:this={dialog}
  class="lg-sheet {className ?? ''}"
  data-full-width={fullWidth ? '' : undefined}
  aria-labelledby={title ? `${uid}-title` : undefined}
  oncancel={onCancel}
  {...rest}
>
  <div class="lg-sheet-scrim" data-dimmed={dimmed ? '' : undefined} aria-hidden="true" onclick={() => dismissible && close()}></div>
  <div
    class="lg-sheet-panel"
    role="dialog"
    aria-modal="true"
    tabindex={-1}
    style="height: {heightOf(points[index])}; --lg-sheet-gap: {drag}px"
    use:glass={{ class: 'lg-sheet-glass' }}
    onpointerdown={onDown}
    onpointermove={onMove}
    onpointerup={onUp}
    onpointercancel={onUp}
  >
    {#if handle}
      <div class="lg-sheet-handle" aria-hidden="true"></div>
    {/if}
    {#if title || action || closeButton}
      <div class="lg-sheet-bar">
        <div class="lg-sheet-title" id={`${uid}-title`}>{@render title?.()}</div>
        <div class="lg-sheet-actions">
          {@render action?.()}
          {#if closeButton}
            <button type="button" class="lg-sheet-close" aria-label="Close" onclick={close}>
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 4 8 8M12 4l-8 8" /></svg>
            </button>
          {/if}
        </div>
      </div>
    {/if}
    <div class="lg-sheet-scroll">
      <div class="lg-sheet-body">
        {@render children?.()}
      </div>
    </div>
  </div>
</dialog>
