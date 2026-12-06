<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'
  import { createSpring, type Spring } from '../core/spring'
  import Spinner from './spinner.svelte'

  type Props = HTMLButtonAttributes & {
    /** Shown before the label. On its own, the button is a circle: give it an `aria-label`. */
    icon?: Snippet
    /** `glass` is clear; `filled` fills it with the accent colour, for the primary action. */
    variant?: 'glass' | 'filled'
    /** Marks an action that deletes or can't be undone: red glass, with a white label. */
    destructive?: boolean
    /** Any CSS colour. */
    tint?: string
    /** Whether it's busy with what it was pressed for. */
    loading?: boolean
    /** Its height: `sm` 28, `md` 32 or `lg` 40 px. */
    size?: 'sm' | 'md' | 'lg'
    children?: Snippet
  }

  let { icon, variant = 'glass', destructive, tint, loading, size, children, class: className, style, type = 'button', onclick, ...rest }: Props = $props()

  let el: HTMLButtonElement
  const slides = $derived(icon == null && children != null)
  let spin = $state<'in' | 'out' | null>(null)

  $effect(() => {
    if (loading && spin !== 'in') spin = 'in'
    else if (!loading && spin === 'in') spin = slides ? 'out' : null
  })

  const options = $derived({ interactive: true, class: `lg-button ${className ?? ''}` })
</script>

<button
  bind:this={el}
  {type}
  use:glass={options}
  data-icon={icon == null ? undefined : children == null ? 'only' : ''}
  data-variant={variant === 'glass' ? undefined : variant}
  data-destructive={destructive ? '' : undefined}
  data-tint={tint ? '' : undefined}
  data-size={size}
  data-loading={loading ? '' : undefined}
  aria-busy={loading || undefined}
  aria-disabled={loading || undefined}
  onclick={loading ? (event) => event.preventDefault() : onclick}
  style={tint ? `--lg-tint: ${tint}; ${style ?? ''}` : style}
  {...rest}
>
  {#if loading}
    <Spinner size="sm" aria-hidden class="lg-button-spinner" data-slide={slides ? '' : undefined} />
  {:else if icon}
    {@render icon()}
  {/if}
  {@render children?.()}
</button>
