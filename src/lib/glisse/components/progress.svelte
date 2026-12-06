<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLDivElement> & {
    /** How far along it is, from 0 to `max`. Left out, it isn't known, and the bar keeps moving. */
    value?: number
    max?: number
  }

  let { value, max = 100, class: className, style, ...rest }: Props = $props()

  const known = $derived(typeof value === 'number')
  const share = $derived(known ? Math.min(1, Math.max(0, (value ?? 0) / (max || 1))) : 0)
</script>

<div
  class="lg-progress {className ?? ''}"
  role="progressbar"
  aria-valuemin={0}
  aria-valuemax={max}
  aria-valuenow={known ? value : undefined}
  data-indeterminate={known ? undefined : ''}
  style={known ? `--lg-progress: ${share}; ${style ?? ''}` : style}
  {...rest}
>
  <div class="lg-progress-fill"></div>
</div>
