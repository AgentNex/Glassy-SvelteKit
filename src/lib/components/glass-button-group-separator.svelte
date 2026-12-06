<script lang="ts">
  type Props = { orientation?: 'horizontal' | 'vertical'; class?: string }
  let { orientation = 'horizontal', class: className = '' }: Props = $props()
</script>

<div
  role="separator"
  aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
  class="shrink-0 bg-white/25 {orientation === 'horizontal' ? 'mx-1 h-5 w-px' : 'my-1 h-px w-5'} {className}"
></div>
