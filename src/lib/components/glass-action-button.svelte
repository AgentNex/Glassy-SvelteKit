<script lang="ts">
  import type { Snippet } from 'svelte'
  import { glassSurface, nodGlass, pulseGlass, type GlassOptics, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassActionState = 'idle' | 'pending' | 'success'

  type Props = {
    /** The work this button runs. It may be async. */
    action?: () => unknown | Promise<unknown>
    children?: Snippet
    pendingLabel?: string
    successLabel?: string
    /** Controlled state. Left out, the button runs its own idle → pending → success. */
    state?: GlassActionState
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg' | 'xl'
    optics?: GlassOptics
    class?: string
    onStateChange?: (state: GlassActionState) => void
  }

  let {
    action,
    children,
    pendingLabel = 'Deploying…',
    successLabel = 'Deployed',
    state: controlledState,
    disabled = false,
    size = 'md',
    optics,
    class: className = '',
    onStateChange,
  }: Props = $props()

  let btn: HTMLButtonElement
  let own = $state<GlassActionState>('idle')
  const status = $derived(controlledState ?? own)

  const sizes = {
    sm: 'h-9 px-4 text-[13px]',
    md: 'h-10 px-5 text-sm',
    lg: 'h-12 px-6 text-[15px]',
    xl: 'h-14 px-7 text-base',
  }

  function set(next: GlassActionState) {
    own = next
    onStateChange?.(next)
  }

  async function run() {
    if (status !== 'idle' || disabled) return
    set('pending')
    nodGlass(btn)
    try {
      await action?.()
      set('success')
      pulseGlass(btn, 0.35)
      setTimeout(() => {
        if ((controlledState ?? own) === 'success') set('idle')
      }, 1600)
    } catch {
      set('idle')
    }
  }

  const surface = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.45,
    optics,
    droplet: status === 'idle' ? 'apart' : 'merged',
    swell: true,
    pull: true,
    disabled,
  })
</script>

<button
  bind:this={btn}
  type="button"
  {disabled}
  data-state={status}
  aria-busy={status === 'pending'}
  onclick={run}
  class="relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/30 bg-white/15 pr-3 pl-5 font-medium whitespace-nowrap text-foreground shadow-sm backdrop-blur-md outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100 {sizes[size]} {className}"
  use:glassSurface={surface}
>
  {#if status === 'pending'}
    {pendingLabel}
  {:else if status === 'success'}
    {successLabel}
    <svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5" /></svg>
  {:else}
    {@render children?.()}
  {/if}
  <span
    data-glass-drop
    class="ml-1 inline-flex size-7 items-center justify-center rounded-full bg-white/25 transition-transform duration-300 {status === 'pending'
      ? 'animate-spin'
      : ''}"
    aria-hidden="true"
    style="--glass-drop-x: 0px; --glass-drop-size: 1; --glass-drop-out: 1;"
  >
    {#if status === 'success'}
      <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-6.5" /></svg>
    {:else}
      <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h9m0 0L8.5 4.5M12 8l-3.5 3.5" /></svg>
    {/if}
  </span>
</button>
