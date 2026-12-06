<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'

  type Props = HTMLButtonAttributes & {
    active?: boolean
    children?: Snippet
  }

  let { children, active = false, class: className = '', type = 'button', ...rest }: Props = $props()
</script>

<button
  {type}
  data-active={active ? '' : undefined}
  class="relative inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors select-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[active]:bg-white/25 data-[active]:text-foreground disabled:cursor-not-allowed disabled:opacity-40 {className}"
  {...rest}
>
  {@render children?.()}
</button>
