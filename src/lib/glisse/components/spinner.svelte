<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLSpanElement> & { size?: 'sm' | 'md' | 'lg' }

  let { size, class: className, ...rest }: Props = $props()
</script>

<span class="lg-spinner {className ?? ''}" data-size={size} {...rest}></span>
