<script lang="ts">
  import {
    GlassActionButton,
    GlassBadge,
    GlassButton,
    GlassButtonGroup,
    GlassButtonGroupItem,
    GlassButtonGroupSeparator,
    GlassCard,
    GlassCheckbox,
    GlassSlider,
    GlassSlideToConfirm,
    GlassSwitch,
    GlassTabs,
    GlassPopover,
    GlassDropdownMenu,
    GlassMenu,
    GlassDialog,
    GlassSelect,
    GlassSearch,
    GlassAccordion,
    GlassToaster,
    toast,
    sweepPage,
  } from '$lib'

  let tab = $state('press')
  let on = $state(true)
  let checked = $state(true)
  let volume = $state(40)
  let fruit = $state('apple')
  let query = $state('')

  const fruits = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
  ]
  const searchItems = [
    { value: 'engine', label: 'Engine', hint: 'core' },
    { value: 'surface', label: 'Glass surface', hint: 'action' },
    { value: 'tokens', label: 'Tokens', hint: 'style' },
    { value: 'sweep', label: 'sweepPage', hint: 'transition' },
  ]
  const accordionItems = [
    { value: 'one', title: 'What draws the glass?', content: 'One shared WebGL2 context, with a 2D canvas per surface.' },
    { value: 'two', title: 'When does it sleep?', content: 'The loop stops when no spring moves, no surface is dirty and the pointer light is still.' },
  ]
  const menuItems = [
    { label: 'Profile' },
    { label: 'Settings' },
    { label: 'Sign out', separatorBefore: true },
  ]

  function turnPage(event: MouseEvent) {
    const el = event.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    sweepPage({
      at: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
      keep: el,
      work: new Promise((resolve) => setTimeout(resolve, 500)),
      change: () => {
        clicks++
      },
    })
  }
  const tabs = [
    { value: 'press', label: 'Press' },
    { value: 'travel', label: 'Travel' },
    { value: 'hold', label: 'Hold' },
  ]
  let clicks = $state(0)
</script>

<svelte:head>
  <title>Liquid Glass for Svelte</title>
</svelte:head>

<main class="relative min-h-dvh overflow-hidden bg-stage text-foreground">
  <!-- A moving, textured backdrop: the glass has something to bend. -->
  <div class="pointer-events-none absolute inset-0" aria-hidden="true">
    <div class="blob blob-a"></div>
    <div class="blob blob-b"></div>
    <div class="blob blob-c"></div>
    <div class="absolute inset-0 grid-lines"></div>
  </div>

  <section class="relative mx-auto flex max-w-5xl flex-col gap-12 px-6 py-20">
    <header class="flex flex-col gap-3">
      <p class="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Svelte 5 · SvelteKit · Tailwind v4</p>
      <h1 class="text-4xl font-semibold tracking-tight sm:text-6xl">Liquid Glass</h1>
      <p class="max-w-xl text-muted-foreground">
        One shared WebGL2 context draws every surface on the page, then sleeps when nothing moves. No React, no wrapper runtime.
      </p>
    </header>

    <div class="flex flex-wrap items-center gap-4">
      <GlassButton size="lg" onclick={() => clicks++}>Press me</GlassButton>
      <GlassButton size="lg" material="tinted" class="bg-sky-600 text-white">Tinted</GlassButton>
      <GlassButton size="lg" disabled>Disabled</GlassButton>
      <span class="text-sm text-muted-foreground">{clicks} press{clicks === 1 ? '' : 'es'}</span>
    </div>

    <div class="grid gap-6 md:grid-cols-2">
      <GlassCard live>
        <h2 class="text-lg font-semibold">Frosted card</h2>
        <p class="mt-2 text-sm text-muted-foreground">
          The rim bends what slides behind it. This card repaints its backdrop every frame because the blobs move.
        </p>
      </GlassCard>

      <GlassCard class="flex flex-col items-start gap-5">
        <h2 class="text-lg font-semibold">Travelling lens</h2>
        <GlassTabs items={tabs} bind:value={tab} />
        <p class="text-sm text-muted-foreground">Selected: {tab}</p>
      </GlassCard>
    </div>

    <GlassCard class="flex flex-col gap-6">
      <h2 class="text-lg font-semibold">Controls and actions</h2>
      <div class="flex flex-wrap items-center gap-6">
        <GlassSwitch bind:checked={on} />
        <GlassCheckbox bind:checked={checked} />
        <GlassBadge>flowing through glass</GlassBadge>
        <GlassButtonGroup>
          <GlassButtonGroupItem active>Day</GlassButtonGroupItem>
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem>Week</GlassButtonGroupItem>
          <GlassButtonGroupItem>Month</GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>
      <GlassSlider bind:value={volume} />
      <div class="flex flex-wrap items-center gap-4">
        <GlassActionButton action={() => new Promise((r) => setTimeout(r, 900))}>Deploy</GlassActionButton>
        <div class="w-full max-w-sm">
          <GlassSlideToConfirm action={() => new Promise((r) => setTimeout(r, 900))} label="Slide to send" />
        </div>
      </div>
    </GlassCard>

    <GlassCard class="flex flex-col gap-5">
      <h2 class="text-lg font-semibold">Overlays, portals and search</h2>
      <div class="flex flex-wrap items-center gap-3">
        <GlassPopover>
          {#snippet trigger()}Popover{/snippet}
          <p class="font-medium">A surface of glass</p>
          <p class="mt-1 text-xs text-muted-foreground">Portalled above the page, drawn by the same engine.</p>
        </GlassPopover>

        <GlassDropdownMenu items={menuItems}>
          {#snippet trigger()}Dropdown{/snippet}
        </GlassDropdownMenu>

        <GlassMenu items={menuItems}>
          {#snippet trigger()}Menu{/snippet}
        </GlassMenu>

        <GlassDialog title="Glass dialog" description="Frosted pane over the whole page.">
          {#snippet trigger()}Dialog{/snippet}
          <p class="text-sm text-muted-foreground">Keyboard focus is trapped by bits-ui; the glass only draws.</p>
        </GlassDialog>

        <GlassButton size="sm" onclick={turnPage}>Turn the page</GlassButton>
        <GlassButton size="sm" onclick={() => toast({ title: 'Saved to glass', description: 'A toast from anywhere.' })}>Toast</GlassButton>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <GlassSelect options={fruits} bind:value={fruit} />
        <GlassSearch items={searchItems} bind:value={query} placeholder="Search the kit…" />
      </div>

      <GlassAccordion items={accordionItems} />
    </GlassCard>

    <p class="text-xs text-faint">
      Reload to check SSR: the page renders the CSS fallback first, then the glass upgrades after hydration.
    </p>
  </section>

  <GlassToaster />
</main>

<style>
  .blob {
    position: absolute;
    border-radius: 9999px;
    filter: blur(2px);
    opacity: 0.85;
  }
  .blob-a {
    top: 8%;
    left: 5%;
    width: 26rem;
    height: 26rem;
    background: radial-gradient(circle at 35% 35%, #ff8a3d, #e6407a 60%, #7b2ff7);
    animation: drift-a 14s ease-in-out infinite alternate;
  }
  .blob-b {
    top: 30%;
    right: 0%;
    width: 22rem;
    height: 22rem;
    background: radial-gradient(circle at 60% 40%, #4dd6ff, #2f6bff 55%, #6b2ff7);
    animation: drift-b 18s ease-in-out infinite alternate;
  }
  .blob-c {
    bottom: -6%;
    left: 35%;
    width: 30rem;
    height: 30rem;
    background: radial-gradient(circle at 40% 40%, #7dffb3, #25c2a0 55%, #1f7ae0);
    animation: drift-c 16s ease-in-out infinite alternate;
  }
  .grid-lines {
    background-image:
      linear-gradient(to right, rgb(0 0 0 / 0.08) 1px, transparent 1px),
      linear-gradient(to bottom, rgb(0 0 0 / 0.08) 1px, transparent 1px);
    background-size: 56px 56px;
  }
  @keyframes drift-a {
    to {
      transform: translate(14rem, 6rem) scale(1.15);
    }
  }
  @keyframes drift-b {
    to {
      transform: translate(-10rem, 8rem) scale(0.9);
    }
  }
  @keyframes drift-c {
    to {
      transform: translate(6rem, -8rem) scale(1.1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .blob {
      animation: none;
    }
  }
</style>
