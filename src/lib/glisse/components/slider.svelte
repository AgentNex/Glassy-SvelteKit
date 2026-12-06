<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'
  import { createLens, type LensOptions } from '../core/lens'
  import { press as pressFeel } from '../core/press'

  type Props = Omit<HTMLInputAttributes, 'value' | 'defaultValue' | 'onchange' | 'size'> & {
    value?: number
    min?: number
    max?: number
    step?: number
    onValueChange?: (value: number) => void
    /** Shown before the slider, as a glyph. */
    label?: string
    size?: 'sm' | 'md' | 'lg'
  }

  let {
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
    onValueChange,
    label,
    size,
    class: className,
    disabled,
    ...rest
  }: Props = $props()

  const LENS: LensOptions = {
    strength: 1.2,
    strengthProperty: '--lg-slider-bend',
    dispersion: 0.6,
    depth: 0.6,
    dome: 0,
    splay: 1,
    relative: true,
    bezel: true,
    paintsLight: true,
  }

  let track: HTMLDivElement
  let thumb: HTMLSpanElement
  let inset: HTMLSpanElement
  let input: HTMLInputElement

  const share = $derived(max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0)

  $effect(() => {
    if (!thumb || !inset || !track) return
    const lens = createLens(thumb, inset, LENS, track)
    const stopPress = pressFeel(thumb)
    const paint = () => {
      lens.update()
    }
    paint()
    const ro = new ResizeObserver(paint)
    ro.observe(track)
    return () => {
      ro.disconnect()
      lens.destroy()
      stopPress()
    }
  })

  function onInput(event: Event) {
    const next = Number((event.currentTarget as HTMLInputElement).value)
    value = next
    onValueChange?.(next)
  }
</script>

<div class="lg-slider {className ?? ''}" data-size={size} data-disabled={disabled ? '' : undefined}>
  {#if label}<span class="lg-slider-label" aria-hidden="true">{label}</span>{/if}
  <div class="lg-slider-track" bind:this={track} style="--lg-slider-line: {share}">
    <div class="lg-slider-fill" style="width: {share * 100}%"></div>
    <span class="lg-slider-thumb" bind:this={thumb} style="left: {share * 100}%">
      <span class="lg-slider-inset" bind:this={inset}></span>
    </span>
    <input
      bind:this={input}
      type="range"
      class="lg-slider-input"
      {min}
      {max}
      {step}
      {disabled}
      value={value}
      oninput={onInput}
      {...rest}
    />
  </div>
</div>
