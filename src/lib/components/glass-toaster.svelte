<script lang="ts">
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'
  import { toasts } from './toast.svelte'

  type Props = {
    class?: string
    side?: 'top' | 'bottom'
    align?: 'start' | 'center' | 'end'
  }

  let { class: className = '', side = 'top', align = 'end' }: Props = $props()

  const panel = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.55,
    blur: 20,
    optics: { shadowFlush: true, shadow: 1.15 },
    swell: false,
    pull: false,
  })

  const tone: Record<string, string> = {
    default: '',
    success: 'text-emerald-600',
    error: 'text-rose-600',
  }
</script>

<div
  class="pointer-events-none fixed inset-x-0 z-[60] flex flex-col gap-2 px-4 {side === 'top'
    ? 'top-4'
    : 'bottom-4 flex-col-reverse'} {align === 'start' ? 'items-start' : align === 'end' ? 'items-end' : 'items-center'} {className}"
  aria-live="polite"
  aria-atomic="false"
>
  {#each toasts.items as item (item.id)}
    <div
      class="pointer-events-auto w-full max-w-sm rounded-2xl border border-white/30 bg-white/20 p-4 text-foreground shadow-xl backdrop-blur-xl"
      use:glassSurface={panel}
      role="status"
    >
      <div class="flex items-start gap-3">
        <span class="mt-0.5 size-2 shrink-0 rounded-full {item.variant === 'success'
          ? 'bg-emerald-500'
          : item.variant === 'error'
            ? 'bg-rose-500'
            : 'bg-sky-500'}"></span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium {tone[item.variant ?? 'default']}">{item.title}</p>
          {#if item.description}
            <p class="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
          {/if}
        </div>
        <button
          type="button"
          class="cursor-pointer rounded-full p-1 text-muted-foreground outline-none hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label="Dismiss"
          onclick={() => toasts.dismiss(item.id)}
        >
          <svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 4 8 8M12 4l-8 8" /></svg>
        </button>
      </div>
    </div>
  {/each}
</div>
