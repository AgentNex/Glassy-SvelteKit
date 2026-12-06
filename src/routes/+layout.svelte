<script lang="ts">
  import '../app.css'
  import { GlassProvider } from '$lib'

  let { children } = $props()
</script>

<GlassProvider>
  {@render children()}
</GlassProvider>
