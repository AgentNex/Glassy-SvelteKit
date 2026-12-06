<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { getContext } from 'svelte'

  type Props = Omit<HTMLButtonAttributes, 'value'> & {
    active?: boolean
    tooltip?: string
    children?: Snippet
  }

  let { active = false, tooltip, children, class: className, ...rest }: Props = $props()
  const sidebar = getContext<{ open: boolean } | undefined>('glisse-sidebar')
</script>

<button
  type="button"
  class="lg-sidebar-menu-button {className ?? ''}"
  data-active={active ? '' : undefined}
  aria-current={active ? 'page' : undefined}
  title={!sidebar?.open ? tooltip : undefined}
  {...rest}
>
  {@render children?.()}
</button>
