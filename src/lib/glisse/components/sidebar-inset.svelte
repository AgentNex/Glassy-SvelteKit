<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLElement> & { children?: Snippet }
  let { children, class: className, ...rest }: Props = $props()
</script>

<main class="lg-sidebar-inset {className ?? ''}" {...rest}>
  {@render children?.()}
</main>
