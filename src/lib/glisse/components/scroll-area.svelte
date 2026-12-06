<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Snippet } from 'svelte'

  type Props = HTMLAttributes<HTMLDivElement> & {
    bar?: number | string
    foot?: number | string
    children?: Snippet
  }

  let { bar, foot, children, class: className, style, ...rest }: Props = $props()

  let view: HTMLDivElement
  let atTop = $state(true)
  let atBottom = $state(true)

  function onScroll() {
    if (!view) return
    atTop = view.scrollTop <= 1
    atBottom = view.scrollTop + view.clientHeight >= view.scrollHeight - 1
  }

  $effect(() => {
    const el = view
    if (!el) return
    onScroll()
    const ro = new ResizeObserver(onScroll)
    ro.observe(el)
    return () => ro.disconnect()
  })

  const depth = (value: number | string | undefined) => (value === undefined ? undefined : typeof value === 'number' ? `${value}px` : value)
</script>

<div class="lg-scroll-area {className ?? ''}" style="--lg-scroll-bar: {depth(bar)}; --lg-scroll-foot: {depth(foot)}; {style ?? ''}" {...rest}>
  <div class="lg-scroll-view" bind:this={view} onscroll={onScroll} data-top={atTop ? '' : undefined} data-bottom={atBottom ? '' : undefined}>
    {@render children?.()}
  </div>
  <div class="lg-scroll-edge" aria-hidden="true"></div>
</div>
