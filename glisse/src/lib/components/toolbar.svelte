<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { glass } from '../core/glass.svelte'

  export type ToolbarItem = {
    id?: string
    /** A button, a select, anything. */
    content: Snippet
    /** Takes more room than the rest, centred. */
    grow?: boolean
  }

  export type ToolbarEntry = ToolbarItem | 'spacer'

  type Props = HTMLAttributes<HTMLDivElement> & {
    entries?: ToolbarEntry[]
    leading?: Snippet
    trailing?: Snippet
    children?: Snippet
  }

  let { entries = [], leading, trailing, children, class: className, ...rest }: Props = $props()
</script>

<div class="lg-toolbar {className ?? ''}" role="toolbar" use:glass={{ class: 'lg-toolbar-glass' }} {...rest}>
  {#if leading}<div class="lg-toolbar-group">{@render leading()}</div>{/if}
  {#each entries as entry, i (i)}
    {#if entry === 'spacer'}
      <span class="lg-toolbar-spacer"></span>
    {:else if entry.grow}
      <div class="lg-toolbar-slot">{@render entry.content()}</div>
    {:else}
      <div class="lg-toolbar-group">{@render entry.content()}</div>
    {/if}
  {/each}
  {@render children?.()}
  {#if trailing}<div class="lg-toolbar-group">{@render trailing()}</div>{/if}
</div>
