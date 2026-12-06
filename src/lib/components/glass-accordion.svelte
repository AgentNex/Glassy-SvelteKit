<script lang="ts">
  import { Accordion } from 'bits-ui'
  import { glassSurface, type GlassSurfaceOptions } from '../engine/surface.svelte'

  export type GlassAccordionItem = { value: string; title: string; content: string }

  type Props = {
    items: GlassAccordionItem[]
    value?: string
    type?: 'single' | 'multiple'
    class?: string
  }

  let { items, value = $bindable(''), type = 'single', class: className = '' }: Props = $props()

  const pill = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.45,
    optics: { shadow: 0.7 },
    swell: false,
    pull: false,
  })

  const panel = $derived<GlassSurfaceOptions>({
    material: 'clear',
    tint: 0.5,
    blur: 16,
    optics: { shadow: 0.8 },
    swell: false,
    pull: false,
  })
</script>

{#if type === 'single'}
  <Accordion.Root type="single" bind:value={value as never} class="flex w-full flex-col gap-3 {className}">
    {#each items as item (item.value)}
      <Accordion.Item value={item.value} class="group rounded-2xl">
        <Accordion.Header>
          <Accordion.Trigger class="relative flex w-full items-center justify-between rounded-2xl border border-white/30 bg-white/10 px-4 py-3 text-left text-sm font-medium backdrop-blur-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <span class="absolute inset-0 rounded-2xl" use:glassSurface={pill} aria-hidden="true"></span>
            <span class="relative z-10 flex w-full items-center justify-between">
              {item.title}
              <svg viewBox="0 0 16 16" class="size-4 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 6 4 4 4-4" /></svg>
            </span>
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content class="mt-2 overflow-hidden rounded-2xl border border-white/20 bg-white/5 text-sm text-muted-foreground">
          <div class="relative px-4 py-3" use:glassSurface={panel}>
            {item.content}
          </div>
        </Accordion.Content>
      </Accordion.Item>
    {/each}
  </Accordion.Root>
{:else}
  <Accordion.Root type="multiple" bind:value={value as never} class="flex w-full flex-col gap-3 {className}">
    {#each items as item (item.value)}
      <Accordion.Item value={item.value} class="group rounded-2xl">
        <Accordion.Header>
          <Accordion.Trigger class="relative flex w-full items-center justify-between rounded-2xl border border-white/30 bg-white/10 px-4 py-3 text-left text-sm font-medium backdrop-blur-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <span class="absolute inset-0 rounded-2xl" use:glassSurface={pill} aria-hidden="true"></span>
            <span class="relative z-10 flex w-full items-center justify-between">
              {item.title}
              <svg viewBox="0 0 16 16" class="size-4 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 6 4 4 4-4" /></svg>
            </span>
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content class="mt-2 overflow-hidden rounded-2xl border border-white/20 bg-white/5 text-sm text-muted-foreground">
          <div class="relative px-4 py-3" use:glassSurface={panel}>
            {item.content}
          </div>
        </Accordion.Content>
      </Accordion.Item>
    {/each}
  </Accordion.Root>
{/if}
