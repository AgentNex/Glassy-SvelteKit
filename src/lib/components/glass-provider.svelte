<script lang="ts">
  import type { Snippet } from 'svelte'
  import { setGlassTempo, type GlassTempo } from '../engine/engine'
  import { GLASS_CSS } from '../engine/surface.svelte'

  type Props = {
    tempo?: GlassTempo
    children?: Snippet
  }

  let { tempo = 'default', children }: Props = $props()

  $effect(() => {
    setGlassTempo(tempo)
  })
</script>

<svelte:head>
  <style data-liquid-glass>{GLASS_CSS}</style>
</svelte:head>

{@render children?.()}
