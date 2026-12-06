<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = HTMLAttributes<HTMLDivElement> & { label?: string; action?: Snippet; children?: Snippet }
  let { label, action, children, class: className, ...rest }: Props = $props()
</script>

<div class="lg-sidebar-group {className ?? ''}" {...rest}>
  {#if label || action}
    <div class="lg-sidebar-group-head">
      {#if label}<span class="lg-sidebar-group-label">{label}</span>{/if}
      {#if action}<span class="lg-sidebar-group-action">{@render action()}</span>{/if}
    </div>
  {/if}
  <div class="lg-sidebar-group-content">
    {@render children?.()}
  </div>
</div>
