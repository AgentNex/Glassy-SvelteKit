<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Snippet } from 'svelte'
  import { glass, type GlassVariant } from '../core/glass.svelte'

  type Props = HTMLAttributes<HTMLDivElement> & {
    /**
     * Which of Apple's two glasses it is. `regular` frosts what's behind it,
     * so what's on it reads over anything. `clear` lets what's behind it
     * through, bent at its rim but hardly softened: for over pictures and
     * video, with bold content on it.
     */
    variant?: GlassVariant
    /** Whether it answers a press as a control's glass does. */
    interactive?: boolean
    /** A colour that tints the glass. */
    tint?: string
    children?: Snippet
  }

  let { variant, interactive = false, tint, class: className, children, ...rest }: Props = $props()

  const options = $derived({ variant, interactive, tint, class: typeof className === 'string' ? className : undefined })
</script>

<div use:glass={options} {...rest}>
  {@render children?.()}
</div>
