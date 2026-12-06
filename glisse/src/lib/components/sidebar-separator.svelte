<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  type Props = HTMLAttributes<HTMLDivElement>
  let { class: className, ...rest }: Props = $props()
</script>

<div class="lg-sidebar-separator {className ?? ''}" role="separator" {...rest}></div>
