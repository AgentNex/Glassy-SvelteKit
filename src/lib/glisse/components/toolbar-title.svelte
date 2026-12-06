<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
    title?: string
    subtitle?: string
    children?: Snippet
  }

  let { title, subtitle, children, class: className, ...rest }: Props = $props()
</script>

<div class="lg-toolbar-title {className ?? ''}" {...rest}>
  {#if title}<span class="lg-toolbar-title-text">{title}</span>{/if}
  {@render children?.()}
  {#if subtitle}<span class="lg-toolbar-subtitle">{subtitle}</span>{/if}
</div>
