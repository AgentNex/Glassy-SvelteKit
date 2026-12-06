<script lang="ts">
  import {
    Glass, Button, Switch, Slider, Progress, Spinner, Input, SearchField, Checkbox,
    RadioGroup, SegmentedControl, Stepper, Combobox, Select, TabBar, Toolbar, ToolbarTitle,
    ScrollArea, Sidebar, SidebarPanel, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup,
    SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator, SidebarInset, SidebarTrigger,
    Menu, ContextMenu, Dialog, Modal, Sheet,
  } from '$lib'

  let on = $state(true)
  let amount = $state(35)
  let text = $state('')
  let query = $state('')
  let ticked = $state(true)
  let radio = $state<string | null>('a')
  let segment = $state<string | null>('day')
  let steps = $state(3)
  let combo = $state<string | null>(null)
  let comboText = $state('')
  let picked = $state('apple')
  let tab = $state<string | null>('home')
  let dialogOpen = $state(false)
  let modalOpen = $state(false)
  let sheetOpen = $state(false)

  const radios = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma' },
  ]
  const segments = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]
  const fruits = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
  ]
  const tabs = [
    { value: 'home', label: 'Home' },
    { value: 'search', label: 'Search' },
    { value: 'profile', label: 'Profile' },
  ]
  const menuItems = [
    { label: 'New window', shortcut: '⌘N' },
    { label: 'Open', shortcut: '⌘O' },
    'separator' as const,
    { label: 'Settings…', shortcut: '⌘,' },
  ]
</script>

<svelte:head>
  <title>Glisse components</title>
</svelte:head>

<div class="lg-page">
  <Sidebar defaultOpen={true}>
    <SidebarPanel>
      <SidebarHeader>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup label="Library">
          <SidebarMenu>
            <SidebarMenuItem><SidebarMenuButton active>Overview</SidebarMenuButton></SidebarMenuItem>
            <SidebarMenuItem><SidebarMenuButton>Components</SidebarMenuButton></SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarSeparator />
      </SidebarContent>
      <SidebarFooter>
        <span class="text-xs">Glisse</span>
      </SidebarFooter>
    </SidebarPanel>
    <SidebarInset>
      <main class="stack">
        <h1 class="text-2xl font-semibold">Every Glisse component</h1>

        <section class="row">
          <Glass variant="regular" interactive><span class="cell">Glass regular</span></Glass>
          <Glass variant="clear" interactive><span class="cell">Glass clear</span></Glass>
          <Glass interactive tint="#3291ff"><span class="cell">Glass tinted</span></Glass>
        </section>

        <section class="row">
          <Button>Button</Button>
          <Button variant="filled">Filled</Button>
          <Button destructive>Delete</Button>
          <Button loading>Saving</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
        </section>

        <section class="row">
          <Switch bind:checked={on} />
          <Checkbox bind:checked={ticked} />
          <Spinner />
          <Progress value={amount} />
          <Progress />
        </section>

        <section class="row wide">
          <Input bind:value={text} placeholder="Your name" clearable />
          <SearchField bind:value={query} />
          <Stepper bind:value={steps} min={0} max={10} />
        </section>

        <section class="row wide">
          <Slider bind:value={amount} />
          <SegmentedControl items={segments} bind:value={segment} />
          <TabBar items={tabs} bind:value={tab} />
        </section>

        <section class="row wide">
          <RadioGroup items={radios} bind:value={radio} />
          <Combobox items={fruits} bind:value={combo} bind:inputValue={comboText} />
          <Select items={fruits} bind:value={picked} />
        </section>

        <section class="row wide">
          <Toolbar>
            <ToolbarTitle title="Toolbar" subtitle="with glass" />
            <Button size="sm">Act</Button>
          </Toolbar>
          <Menu items={menuItems} aria-label="Example menu" />
          <ContextMenu items={menuItems} aria-label="Example context area">
            <span class="cell">Right-click me</span>
          </ContextMenu>
        </section>

        <section class="row">
          <Button onclick={() => (dialogOpen = true)}>Open Dialog</Button>
          <Button onclick={() => (modalOpen = true)}>Open Modal</Button>
          <Button onclick={() => (sheetOpen = true)}>Open Sheet</Button>
        </section>

        <ScrollArea class="scroll-demo">
          <div class="tall">
            {#each Array(20) as _, i (i)}
              <p>Scrollable row {i + 1}</p>
            {/each}
          </div>
        </ScrollArea>

        <Dialog bind:open={dialogOpen}>
          {#snippet title()}Glass dialog{/snippet}
          {#snippet description()}Rendered in a native dialog element.{/snippet}
          {#snippet actions()}<Button onclick={() => (dialogOpen = false)}>Close</Button>{/snippet}
          <Input placeholder="Inside the dialog" />
        </Dialog>

        <Modal bind:open={modalOpen}>
          {#snippet title()}Glass modal{/snippet}
          {#snippet footer()}<Button onclick={() => (modalOpen = false)}>Done</Button>{/snippet}
          <p>Body content.</p>
        </Modal>

        <Sheet bind:open={sheetOpen}>
          {#snippet title()}Glass sheet{/snippet}
          <p>Drag the handle, or press Escape.</p>
        </Sheet>
      </main>
    </SidebarInset>
  </Sidebar>
</div>

<style>
  .lg-page {
    min-height: 100dvh;
    background:
      radial-gradient(60rem 40rem at 20% 0%, #ff9a3d55, transparent 60%),
      radial-gradient(50rem 40rem at 100% 30%, #3466ff55, transparent 60%),
      radial-gradient(50rem 40rem at 30% 100%, #2bd6a855, transparent 60%),
      #f3f4f7;
    color: var(--lg-foreground);
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 2rem;
    max-width: 60rem;
    margin: 0 auto;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
  }
  .row.wide > * {
    min-width: 14rem;
    flex: 1;
  }
  .cell {
    display: inline-block;
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
    font-weight: 600;
  }
  :global(.scroll-demo) {
    height: 10rem;
  }
  .tall p {
    margin: 0.25rem 0;
  }
</style>
