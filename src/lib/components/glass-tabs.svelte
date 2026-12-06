<script lang="ts">
  import { Tabs } from 'bits-ui'
  import { getGlassEngine, SPRINGS, stepSpring } from '../engine/engine'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassTabOption = { value: string; label: string; disabled?: boolean }

  type Props = {
    items: GlassTabOption[]
    value?: string
    onValueChange?: (value: string) => void
    class?: string
    /** Fine-tuning of the travelling lens. */
    lens?: GlassSurfaceOptions
  }

  let {
    items,
    value = $bindable(''),
    onValueChange,
    class: className = '',
    lens,
  }: Props = $props()

  let listEl: HTMLDivElement
  let lensX = $state(0)
  let lensW = $state(0)
  let positioned = false
  let curX = 0
  let curW = 0

  const springX = { x: 0, v: 0 }
  const springW = { x: 0, v: 0 }

  const lensSurface = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.45,
    optics: { shadow: 0.5, refraction: 0.8 },
    swell: false,
    pull: false,
    ...lens,
  })

  $effect(() => {
    // Track the selection and the item list.
    value
    items
    const list = listEl
    if (!list) return
    const active = list.querySelector<HTMLElement>('[data-state="active"]')
    if (!active) return
    const targetX = active.offsetLeft
    const targetW = active.offsetWidth
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!positioned || reduced) {
      positioned = true
      curX = targetX
      curW = targetW
      lensX = targetX
      lensW = targetW
      return
    }
    const engine = getGlassEngine()
    if (!engine) {
      curX = targetX
      curW = targetW
      lensX = targetX
      lensW = targetW
      return
    }
    springX.x = curX
    springX.v = 0
    springW.x = curW
    springW.v = 0
    return engine.drive((dt) => {
      const a = stepSpring(springX, targetX, SPRINGS.slide, dt)
      const b = stepSpring(springW, targetW, SPRINGS.slide, dt)
      curX = springX.x
      curW = springW.x
      lensX = curX
      lensW = curW
      return a || b
    })
  })
</script>

<Tabs.Root
  value={value || undefined}
  onValueChange={(next) => {
    value = next
    onValueChange?.(next)
  }}
  class={className}
>
  <div bind:this={listEl} class="relative inline-flex items-center rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur-md">
    <div
      class="pointer-events-none absolute top-1 bottom-1 left-0 z-0 rounded-full border border-white/30 bg-white/25"
      style:left="{lensX}px"
      style:width="{lensW}px"
      use:glassSurface={lensSurface}
      aria-hidden="true"
    ></div>
    <Tabs.List class="relative z-10 flex items-center">
      {#each items as item (item.value)}
        <Tabs.Trigger
          value={item.value}
          disabled={item.disabled}
          class="inline-flex h-9 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors select-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=active]:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          {item.label}
        </Tabs.Trigger>
      {/each}
    </Tabs.List>
  </div>
</Tabs.Root>
