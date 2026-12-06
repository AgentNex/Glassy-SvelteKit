<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'
  import { createSpring } from '../core/spring'
  import { createLens, type LensOptions } from '../core/lens'

  type Props = Omit<HTMLButtonAttributes, 'value' | 'defaultChecked' | 'onchange'> & {
    checked?: boolean
    onCheckedChange?: (checked: boolean) => void
  }

  let { checked = $bindable(false), onCheckedChange, class: className, ...rest }: Props = $props()

  /** The thumb's travel across the track, in px (from the 67px track to its 26px thumb). */
  const TRAVEL = 57.9 * (26 / 67)
  const unit = (value: number) => Math.min(1, Math.max(0, value))

  const LENS: LensOptions = {
    strength: 0.45,
    strengthProperty: '--lg-switch-bend',
    dispersion: 1,
    depth: 2,
    dome: 6,
    splay: 0.4,
  }

  let el: HTMLButtonElement
  let bed: HTMLSpanElement
  let track: HTMLSpanElement
  let inset: HTMLSpanElement
  let fill: HTMLSpanElement
  let insetFill: HTMLSpanElement
  let thumb: HTMLSpanElement
  let face: HTMLSpanElement

  let x = $state(0)
  let scale = $state(0.65)

  $effect(() => {
    // Client only: the lens needs a laid-out page.
    if (!thumb || !inset || !bed) return
    const lens = createLens(thumb, inset, LENS, bed)
    const paint = () => {
      thumb.style.transform = `translate(${x}px, -50%) scale(${scale})`
      lens.update()
    }
    let positionValue = checked ? 1 : 0
    const position = createSpring(checked ? 1 : 0, 1000, 80, (value) => {
      positionValue = value
      x = value * TRAVEL
      paint()
    })
    const color = createSpring(checked ? 1 : 0, 1000, 80, (value) => {
      fill.style.opacity = String(unit(value))
      insetFill.style.opacity = String(unit(value))
    })
    const lifted = createSpring(0, 2000, 80, (value) => {
      scale = 0.65 + 0.25 * value
      face.style.opacity = String(1 - 0.85 * unit(value))
      el.style.setProperty('--lg-lift', String(unit(value)))
      lens.setActive(value > 0.01)
      paint()
    })
    position.paint()
    color.paint()
    lifted.paint()

    const sync = () => {
      position.set(checked ? 1 : 0)
      color.set(checked ? 1 : 0)
    }

    let gesture: { id: number; x: number; from: number; moved: boolean; scale: number } | null = null
    let ignoreClick = false

    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || el.disabled) return
      const box = el.getBoundingClientRect()
      gesture = {
        id: event.pointerId,
        x: event.clientX,
        from: checked ? 1 : 0,
        moved: false,
        scale: el.offsetWidth && box.width ? box.width / el.offsetWidth : 1,
      }
      el.setPointerCapture(event.pointerId)
      lifted.set(1)
    }

    const move = (event: PointerEvent) => {
      if (event.pointerId !== gesture?.id) return
      const dx = (event.clientX - gesture.x) / gesture.scale
      if (!gesture.moved && Math.abs(dx) < 4) return
      gesture.moved = true
      const value = gesture.from + dx / TRAVEL
      position.set(unit(value))
      color.set(value > 0.5 ? 1 : 0)
    }

    const up = () => {
      if (!gesture) return
      const moved = gesture.moved
      const settle = positionValue > 0.5
      if (el.hasPointerCapture(gesture.id)) el.releasePointerCapture(gesture.id)
      gesture = null
      lifted.set(0)
      if (!moved) return sync()
      ignoreClick = true
      if (settle !== checked) {
        checked = settle
        onCheckedChange?.(checked)
      }
      requestAnimationFrame(sync)
    }

    const click = (event: MouseEvent) => {
      if (ignoreClick) {
        ignoreClick = false
        event.preventDefault()
        return
      }
      checked = !checked
      onCheckedChange?.(checked)
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', click)

    return () => {
      lens.destroy()
      position.stop()
      color.stop()
      lifted.stop()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click)
      el.style.removeProperty('--lg-lift')
    }
  })
</script>

<button
  bind:this={el}
  type="button"
  role="switch"
  aria-checked={checked}
  use:glass={{ class: `lg-switch ${className ?? ''}` }}
  {...rest}
>
  <span class="lg-switch-track" bind:this={track}>
    <span class="lg-switch-fill" bind:this={fill}></span>
    <span class="lg-switch-inset" bind:this={inset}>
      <span class="lg-switch-fill" bind:this={insetFill}></span>
    </span>
    <span class="lg-switch-bed" bind:this={bed}></span>
    <span class="lg-switch-thumb" bind:this={thumb}>
      <span class="lg-thumb-face" bind:this={face}></span>
    </span>
  </span>
</button>
