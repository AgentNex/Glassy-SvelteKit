<script lang="ts">
  import type { Snippet } from 'svelte'
  import { getContext, setContext } from 'svelte'
  import { glass } from '../core/glass.svelte'

  export type SidebarCollapsible = 'offcanvas' | 'icon' | 'none'

  export type SidebarContext = {
    readonly open: boolean
    readonly mobile: boolean
    setOpen: (open: boolean) => void
    toggle: () => void
  }

  type Props = {
    /** Whether it starts open. */
    defaultOpen?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
    /** How it gives way when closed. */
    collapsible?: SidebarCollapsible
    class?: string
    children?: Snippet
  }

  let { defaultOpen = true, open = $bindable(defaultOpen), onOpenChange, collapsible = 'offcanvas', class: className, children }: Props = $props()

  let mobile = $state(false)

  $effect(() => {
    const query = matchMedia('(max-width: 48rem)')
    const update = () => (mobile = query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  })

  const setOpen = (next: boolean) => {
    open = next
    onOpenChange?.(next)
  }

  const context: SidebarContext = {
    get open() {
      return open
    },
    get mobile() {
      return mobile
    },
    setOpen,
    toggle: () => setOpen(!open),
  }
  setContext('glisse-sidebar', context)

  $effect(() => {
    if (typeof document !== 'undefined') document.documentElement.style.setProperty('--lg-sidebar-open', open ? '1' : '0')
  })
</script>

<div
  class="lg-sidebar-wrapper {className ?? ''}"
  data-open={open ? '' : undefined}
  data-collapsible={collapsible}
  data-mobile={mobile ? '' : undefined}
>
  {@render children?.()}
</div>
