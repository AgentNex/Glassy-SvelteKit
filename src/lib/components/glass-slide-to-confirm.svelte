<script lang="ts">
  import type { Snippet } from 'svelte'
  import { clamp } from '../engine/engine'
  import { glassSurface, pulseGlass, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassSlideState = 'idle' | 'pending' | 'success'
  export type GlassSlideSize = 'sm' | 'md' | 'lg' | 'xl'

  type Props = {
    /** Runs once the thumb reaches the end. May be async. */
    action?: () => unknown | Promise<unknown>
    children?: Snippet
    label?: string
    pendingLabel?: string
    successLabel?: string
    size?: GlassSlideSize
    disabled?: boolean
    class?: string
    onStateChange?: (state: GlassSlideState) => void
  }

  let {
    action,
    children,
    label = 'Slide to confirm',
    pendingLabel = 'Sending…',
    successLabel = 'Sent',
    size = 'md',
    disabled = false,
    class: className = '',
    onStateChange,
  }: Props = $props()

  const heights: Record<GlassSlideSize, string> = {
    sm: 'h-11',
    md: 'h-13',
    lg: 'h-15',
    xl: 'h-17',
  }

  let trackEl: HTMLDivElement
  let thumbEl: HTMLDivElement
  let trackW = $state(0)
  let thumbX = $state(0)
  let dragging = $state(false)
  let status = $state<GlassSlideState>('idle')
  let start = 0

  const THUMB = 44
  const PAD = 4
  const maxX = $derived(Math.max(0, trackW - THUMB - PAD * 2))
  const progress = $derived(maxX > 0 ? clamp(thumbX / maxX) : 0)

  function set(next: GlassSlideState) {
    status = next
    onStateChange?.(next)
  }

  $effect(() => {
    const el = trackEl
    if (!el) return
    const ro = new ResizeObserver(() => (trackW = el.clientWidth))
    ro.observe(el)
    trackW = el.clientWidth
    return () => ro.disconnect()
  })

  function down(e: PointerEvent) {
    if (status !== 'idle' || disabled) return
    dragging = true
    start = e.clientX - thumbX
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
  }

  function move(e: PointerEvent) {
    if (!dragging) return
    thumbX = clamp(e.clientX - start, 0, maxX)
  }

  function up() {
    if (!dragging) return
    dragging = false
    if (progress > 0.85) confirm()
    else thumbX = 0
  }

  async function confirm() {
    if (status !== 'idle') return
    set('pending')
    thumbX = maxX
    try {
      await action?.()
      set('success')
      pulseGlass(thumbEl, 0.4)
      setTimeout(() => {
        if (status === 'success') {
          set('idle')
          thumbX = 0
        }
      }, 1400)
    } catch {
      set('idle')
      thumbX = 0
    }
  }

  function key(e: KeyboardEvent) {
    if (disabled || status !== 'idle') return
    if (e.key === 'ArrowRight') thumbX = clamp(thumbX + maxX / 5, 0, maxX)
    else if (e.key === 'ArrowLeft') thumbX = clamp(thumbX - maxX / 5, 0, maxX)
    else if (e.key === 'End') thumbX = maxX
    else if (e.key === 'Home') thumbX = 0
    else if (e.key === 'Enter' && progress > 0.85) confirm()
    else return
    e.preventDefault()
  }

  const track = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.55,
    optics: { shadow: 0.5 },
    swell: false,
    pull: false,
    disabled,
  })

  const thumbSurface = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.35,
    optics: { shadow: 1, refraction: 1.3 },
    swell: false,
    pull: false,
    disabled,
  })
</script>

<div
  bind:this={trackEl}
  class="relative flex w-full items-center overflow-hidden rounded-full border border-white/30 bg-white/10 shadow-inner backdrop-blur-md {heights[size]} {className}"
  use:glassSurface={track}
>
  <div class="pointer-events-none absolute inset-0 flex items-center justify-center px-14 text-sm font-medium text-muted-foreground">
    {#if status === 'pending'}
      {pendingLabel}
    {:else if status === 'success'}
      {successLabel}
    {:else}
      {children ? '' : label}
      {@render children?.()}
    {/if}
  </div>
  <div
    bind:this={thumbEl}
    role="slider"
    tabindex={disabled ? -1 : 0}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(progress * 100)}
    aria-valuetext={`${Math.round(progress * 100)}%`}
    aria-label={label}
    aria-disabled={disabled}
    class="relative z-10 m-1 flex size-11 shrink-0 touch-none items-center justify-center rounded-full border border-white/45 bg-white/25 text-foreground shadow-md outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring {dragging
      ? 'cursor-grabbing'
      : 'cursor-grab'} {!dragging
      ? 'transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)]'
      : ''} motion-reduce:transition-none"
    style:transform="translateX({thumbX}px)"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onkeydown={key}
    use:glassSurface={thumbSurface}
  >
    {#if status === 'success'}
      <svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5" /></svg>
    {:else if status === 'pending'}
      <svg viewBox="0 0 16 16" class="size-4 animate-spin" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 2a6 6 0 1 0 6 6" /></svg>
    {:else}
      <svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h9m0 0L8.5 4.5M12 8l-3.5 3.5" /></svg>
    {/if}
  </div>
</div>
