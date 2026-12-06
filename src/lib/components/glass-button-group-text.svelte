<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLSpanElement> & { children?: Snippet }

  let { children, class: className = '', ...rest }: Props = $props()
</script>

<span class="px-3 text-xs font-medium text-muted-foreground select-none {className}" {...rest}>
  {@render children?.()}
</span>
