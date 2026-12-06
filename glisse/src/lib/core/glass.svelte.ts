// The glass material as a Svelte action: the Svelte port of glass.tsx's
// lifecycle. It sets the host up, refracts it (the SVG lens, the backdrop
// mirroring and the rim) and, when interactive, gives it the press physics.
// Everything is undone on destroy.

import { cx } from './cx'
import { press } from './press'
import { refract } from './refraction'

export type GlassVariant = 'regular' | 'clear'

export type GlassOptions = {
  /** `regular` frosts what's behind it; `clear` lets it through, bent at the rim. */
  variant?: GlassVariant
  /** Whether it answers a press as a control's glass does. */
  interactive?: boolean
  /** A colour that tints the glass. */
  tint?: string

  /** Extra classes, joined after `lg-glass`. */
  class?: string

  /** Whether it bends its backdrop itself (the tab bar's lifted lens passes false). */
  bendsBackdrop?: boolean

  /** The browser may filter the live backdrop here (Chromium). */
  selection?: boolean
}

function update(node: HTMLElement, options: GlassOptions) {
  node.className = cx('lg-glass', options.class)
  if (options.variant) node.dataset.variant = options.variant
  else delete node.dataset.variant
  if (options.interactive) node.dataset.interactive = ''
  else delete node.dataset.interactive
  if (options.tint) {
    node.dataset.tint = ''
    node.style.setProperty('--lg-tint', options.tint)
  } else {
    delete node.dataset.tint
    node.style.removeProperty('--lg-tint')
  }
}

/**
 * Svelte action for the glass material:
 *
 *   <div use:glass={{ variant: 'clear', interactive: true }}>…</div>
 *
 * On SSR nothing runs; the stylesheet's `.lg-glass` gives the first paint.
 */
export function glass(node: HTMLElement, options: GlassOptions = {}) {
  update(node, options)
  let stopRefract: (() => void) | null = null
  let stopPress: (() => void) | null = null
  let current = options

  const mount = () => {
    if (typeof window === 'undefined') return
    stopRefract?.()
    stopPress?.()
    stopRefract = refract(node, current.selection ?? false, current.bendsBackdrop ?? true)
    stopPress = press(node, current.interactive ?? false)
  }

  mount()

  return {
    update(next: GlassOptions) {
      const rebend =
        next.selection !== current.selection ||
        next.bendsBackdrop !== current.bendsBackdrop ||
        next.interactive !== current.interactive
      current = next
      update(node, next)
      if (rebend) mount()
    },
    destroy() {
      stopRefract?.()
      stopPress?.()
    },
  }
}

/** Attachment form, for `{@attach glass(opts)}` (Svelte 5.29+). */
export function glassAttachment(options: GlassOptions = {}) {
  return (node: HTMLElement) => {
    const action = glass(node, options)
    return () => action.destroy()
  }
}
