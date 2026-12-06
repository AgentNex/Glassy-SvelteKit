<script lang="ts">
  import { Slider } from 'bits-ui'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = {
    value?: number
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    class?: string
    onValueChange?: (value: number) => void
  }

  let {
    value = $bindable(50),
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    class: className = '',
    onValueChange,
  }: Props = $props()

  const thumb = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.32,
    optics: { shadow: 1, refraction: 1.25, magnify: 0.04 },
    swell: false,
    pull: false,
  })
</script>

<Slider.Root
  type="single"
  bind:value
  {min}
  {max}
  {step}
  {disabled}
  onValueChange={(next) => onValueChange?.(next)}
  class="relative flex h-8 w-full touch-none items-center rounded-full select-none {className}"
>
  {#snippet children()}
    <div class="pointer-events-none absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full border border-white/20 bg-black/10">
      <Slider.Range class="absolute h-full rounded-full bg-sky-500/80" />
    </div>
    <Slider.Thumb
      index={0}
      class="relative block size-7 cursor-grab rounded-full border border-white/40 bg-white/20 shadow-md outline-none transition-[scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing active:scale-110 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
    >
      <span class="absolute inset-0 rounded-full" use:glassSurface={thumb}></span>
    </Slider.Thumb>
  {/snippet}
</Slider.Root>
