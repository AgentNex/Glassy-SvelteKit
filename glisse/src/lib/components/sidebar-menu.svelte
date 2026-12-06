<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLUListElement> & { children?: Snippet }
  let { children, class: className, ...rest }: Props = $props()
</script>

<ul class="lg-sidebar-menu {className ?? ''}" {...rest}>
  {@render children?.()}
</ul>
