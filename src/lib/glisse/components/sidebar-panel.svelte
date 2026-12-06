<script lang="ts">
  import type { Snippet } from 'svelte'
  import { getContext } from 'svelte'

  type Props = { class?: string; children?: Snippet }

  let { class: className, children }: Props = $props()
  const sidebar = getContext<{ open: boolean; mobile: boolean; setOpen: (open: boolean) => void } | undefined>('glisse-sidebar')
</script>

<aside class="lg-sidebar {className ?? ''}" data-state={sidebar?.open ? 'expanded' : 'collapsed'} aria-label="Sidebar">
  <div class="lg-sidebar-panel">
    {@render children?.()}
  </div>
</aside>

{#if sidebar?.mobile && sidebar.open}
  <div class="lg-sidebar-scrim" role="presentation" onclick={() => sidebar.setOpen(false)}></div>
{/if}
