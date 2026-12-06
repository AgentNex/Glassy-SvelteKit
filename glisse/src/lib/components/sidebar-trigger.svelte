<script lang="ts">
  import { getContext } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'

  type Props = HTMLButtonAttributes & { class?: string }
  let { class: className, ...rest }: Props = $props()
  const sidebar = getContext<{ toggle: () => void; open: boolean } | undefined>('glisse-sidebar')
</script>

<button
  type="button"
  class="lg-sidebar-trigger {className ?? ''}"
  aria-label={sidebar?.open ? 'Close sidebar' : 'Open sidebar'}
  aria-expanded={sidebar?.open}
  onclick={() => sidebar?.toggle()}
  {...rest}
>
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" /></svg>
</button>
