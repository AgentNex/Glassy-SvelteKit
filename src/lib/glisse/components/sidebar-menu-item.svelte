<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLLIElement> & { children?: Snippet }
  let { children, class: className, ...rest }: Props = $props()
</script>

<li class="lg-sidebar-menu-item {className ?? ''}" {...rest}>
  {@render children?.()}
</li>
