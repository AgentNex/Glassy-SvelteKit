<script lang="ts">
  import { Switch } from 'bits-ui'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  type Props = {
    checked?: boolean
    disabled?: boolean
    name?: string
    class?: string
    onCheckedChange?: (checked: boolean) => void
  }

  let { checked = $bindable(false), disabled = false, name, class: className = '', onCheckedChange }: Props = $props()

  const knob = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.3,
    optics: { shadow: 0.9, refraction: 1.15, rim: 1.1 },
    swell: false,
    pull: false,
  })
</script>

<Switch.Root
  bind:checked
  {disabled}
  {name}
  onCheckedChange={(next) => onCheckedChange?.(next)}
  class="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border border-white/30 bg-black/15 p-1 shadow-inner transition-colors outline-none select-none data-[state=checked]:bg-sky-500/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 {className}"
>
  <Switch.Thumb
    class="relative block size-6 rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] data-[state=checked]:translate-x-6 motion-reduce:transition-none"
  >
    <span class="absolute inset-0 rounded-full" use:glassSurface={knob}></span>
  </Switch.Thumb>
</Switch.Root>
