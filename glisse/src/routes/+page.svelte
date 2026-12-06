<script lang="ts">
  import { Button, Glass, Progress, Slider, Spinner, Switch } from '$lib'

  let size = $state(50)
  let depth = $state(30)
  let bend = $state(2)
  let dispersion = $state(0.6)
  let zoom = $state(1)
  let frost = $state(0.5)
  let checked = $state(true)
  let volume = $state(40)

  const style = $derived(
    `--lg-glass-bend: ${bend}; --lg-glass-dispersion: ${dispersion}; --lg-tune-depth: ${depth / 100}; --lg-tune-zoom: ${zoom}; --lg-tune-frost: ${frost}; width: ${size}%;`,
  )
</script>

<svelte:head>
  <title>Glisse for Svelte</title>
</svelte:head>

<main class="page">
  <div class="scene" aria-hidden="true">
    <div class="orb orb-a"></div>
    <div class="orb orb-b"></div>
    <div class="orb orb-c"></div>
    <div class="stripes"></div>
  </div>

  <section class="stage">
    <header class="intro">
      <p class="eyebrow">Svelte 5 · SvelteKit · zero runtime dependencies</p>
      <h1>Glisse</h1>
      <p class="lede">Apple's Liquid Glass: SVG displacement, chromatic dispersion and spring physics.</p>
    </header>

    <div class="tuner">
      <Slider label="Size" bind:value={size} />
      <Slider label="Depth" bind:value={depth} />
      <Slider label="Bend" bind:value={bend} min={0} max={4} step={0.1} />
      <Slider label="Dispersion" bind:value={dispersion} min={0} max={1.5} step={0.05} />
      <Slider label="Zoom" bind:value={zoom} min={0.5} max={2} step={0.05} />
      <Slider label="Frost" bind:value={frost} min={0} max={1} step={0.05} />
    </div>

    <div class="arena" data-glisse-backdrop>
      <div class="lens-box" style={style}>
        <Glass interactive variant="clear">
          <span class="lens-label">live lens</span>
        </Glass>
      </div>
    </div>

    <div class="controls">
      <Button>Press</Button>
      <Button variant="filled">Filled</Button>
      <Button destructive>Delete</Button>
      <Button loading>Saving</Button>
      <Button size="sm">Small</Button>
      <Button size="lg">Large</Button>
      <Switch bind:checked />
      <Slider bind:value={volume} />
      <Progress value={volume} />
      <Progress />
      <Spinner />
    </div>

    <p class="note">Reload to check SSR: the stylesheet paints the glass before hydration.</p>
  </section>
</main>

<style>
  .page {
    position: relative;
    min-height: 100dvh;
    overflow: hidden;
    color: var(--lg-foreground);
    font-family:
      ui-sans-serif,
      system-ui,
      -apple-system,
      'Segoe UI',
      sans-serif;
  }
  .scene {
    position: absolute;
    inset: 0;
    z-index: 0;
    background: linear-gradient(135deg, #1b1040 0%, #3a1760 40%, #0f2a4d 70%, #07202a 100%);
  }
  .orb {
    position: absolute;
    border-radius: 9999px;
    filter: blur(4px);
    opacity: 0.9;
  }
  .orb-a {
    top: 5%;
    left: 8%;
    width: 30rem;
    height: 30rem;
    background: radial-gradient(circle at 35% 35%, #ff9a3d, #ff3d7f 55%, #a72bff);
    animation: drift 16s ease-in-out infinite alternate;
  }
  .orb-b {
    top: 28%;
    right: 2%;
    width: 24rem;
    height: 24rem;
    background: radial-gradient(circle at 60% 40%, #59e0ff, #3466ff 55%, #7a2bff);
    animation: drift 20s ease-in-out infinite alternate-reverse;
  }
  .orb-c {
    bottom: -8%;
    left: 32%;
    width: 34rem;
    height: 34rem;
    background: radial-gradient(circle at 40% 40%, #8dffc4, #2bd6a8 55%, #1688ff);
    animation: drift 18s ease-in-out infinite alternate;
  }
  .stripes {
    position: absolute;
    inset: 0;
    background-image: repeating-linear-gradient(120deg, rgb(255 255 255 / 0.09) 0 10px, transparent 10px 34px);
  }
  @keyframes drift {
    to {
      transform: translate(9rem, 5rem) scale(1.18);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .orb {
      animation: none;
    }
  }
  .stage {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
    max-width: 72rem;
    margin: 0 auto;
    padding: 5rem 1.5rem;
  }
  .intro {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    color: #fff;
  }
  .eyebrow {
    margin: 0;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    opacity: 0.75;
  }
  h1 {
    margin: 0;
    font-size: clamp(2.5rem, 8vw, 5rem);
    font-weight: 600;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .lede {
    max-width: 34rem;
    margin: 0;
    opacity: 0.8;
  }
  .tuner {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 1.25rem 2rem;
    padding: 1.5rem;
    border-radius: 1.5rem;
    background: rgb(255 255 255 / 0.08);
  }
  .arena {
    position: relative;
    display: grid;
    place-items: center;
    min-height: 24rem;
    border-radius: 2rem;
    overflow: hidden;
  }
  .lens-box {
    min-width: 12rem;
    transition: width 0.2s ease;
  }
  .lens-box :global(.lg-glass) {
    display: grid;
    place-items: center;
    height: 12rem;
    border-radius: 3rem;
  }
  .lens-label {
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #fff;
    opacity: 0.85;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem;
    border-radius: 1.5rem;
    background: rgb(255 255 255 / 0.08);
  }
  .note {
    margin: 0;
    font-size: 0.75rem;
    opacity: 0.6;
    color: #fff;
  }
</style>
