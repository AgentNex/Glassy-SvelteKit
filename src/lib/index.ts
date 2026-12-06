// Liquid Glass for Svelte 5 and SvelteKit, drawn by one shared WebGL2 engine.
// MIT. Port of bilalgursen/liquid-glass (Copyright (c) 2026 Bilal Abdullah Gürşen).

export { default as GlassProvider } from './components/glass-provider.svelte'
export { default as GlassButton, type GlassButtonSize } from './components/glass-button.svelte'
export { default as GlassCard } from './components/glass-card.svelte'
export { default as GlassTabs, type GlassTabOption } from './components/glass-tabs.svelte'
export { default as GlassActionButton, type GlassActionState } from './components/glass-action-button.svelte'
export { default as GlassBadge } from './components/glass-badge.svelte'
export { default as GlassSlideToConfirm, type GlassSlideState, type GlassSlideSize } from './components/glass-slide-to-confirm.svelte'
export { default as GlassSwitch } from './components/glass-switch.svelte'
export { default as GlassSlider } from './components/glass-slider.svelte'
export { default as GlassCheckbox } from './components/glass-checkbox.svelte'
export { default as GlassButtonGroup, type GlassButtonGroupSize, type GlassButtonGroupOrientation } from './components/glass-button-group.svelte'
export { default as GlassButtonGroupItem } from './components/glass-button-group-item.svelte'
export { default as GlassButtonGroupSeparator } from './components/glass-button-group-separator.svelte'
export { default as GlassButtonGroupText } from './components/glass-button-group-text.svelte'

// Glisse: Apple's Liquid Glass (SVG displacement, dispersion, spring physics).
// Its own CSS is exported separately as `glassy-sveltekit/glisse.css`.
export { default as Glass } from './glisse/components/glass.svelte'
export { default as Button } from './glisse/components/button.svelte'
export { default as Switch } from './glisse/components/switch.svelte'
export { default as Slider } from './glisse/components/slider.svelte'
export { default as Progress } from './glisse/components/progress.svelte'
export { default as Spinner } from './glisse/components/spinner.svelte'
export { default as Input } from './glisse/components/input.svelte'
export { default as SearchField } from './glisse/components/search-field.svelte'
export { default as Checkbox } from './glisse/components/checkbox.svelte'
export { default as RadioGroup, type RadioGroupItem } from './glisse/components/radio-group.svelte'
export { default as SegmentedControl, type SegmentedControlItem } from './glisse/components/segmented-control.svelte'
export { default as Stepper } from './glisse/components/stepper.svelte'
export { default as Combobox, type ComboboxItem } from './glisse/components/combobox.svelte'
export { default as Select, type SelectItem } from './glisse/components/select.svelte'
export { default as TabBar, type TabBarItem } from './glisse/components/tab-bar.svelte'
export { default as Toolbar, type ToolbarItem, type ToolbarEntry } from './glisse/components/toolbar.svelte'
export { default as ToolbarTitle } from './glisse/components/toolbar-title.svelte'
export { default as ScrollArea } from './glisse/components/scroll-area.svelte'
export { default as Sidebar, type SidebarCollapsible } from './glisse/components/sidebar.svelte'
export { default as SidebarPanel } from './glisse/components/sidebar-panel.svelte'
export { default as SidebarHeader } from './glisse/components/sidebar-header.svelte'
export { default as SidebarContent } from './glisse/components/sidebar-body.svelte'
export { default as SidebarFooter } from './glisse/components/sidebar-footer.svelte'
export { default as SidebarGroup } from './glisse/components/sidebar-group.svelte'
export { default as SidebarMenu } from './glisse/components/sidebar-menu.svelte'
export { default as SidebarMenuItem } from './glisse/components/sidebar-menu-item.svelte'
export { default as SidebarMenuButton } from './glisse/components/sidebar-menu-button.svelte'
export { default as SidebarSeparator } from './glisse/components/sidebar-separator.svelte'
export { default as SidebarInset } from './glisse/components/sidebar-inset.svelte'
export { default as SidebarTrigger } from './glisse/components/sidebar-trigger.svelte'
export { useSidebar } from './glisse/components/sidebar-use'
export { default as Menu, type MenuItem, type MenuEntry } from './glisse/components/menu.svelte'
export { default as ContextMenu } from './glisse/components/context-menu.svelte'
export { default as Dialog } from './glisse/components/dialog.svelte'
export { default as Modal } from './glisse/components/modal.svelte'
export { default as Sheet, type SheetSnapPoint } from './glisse/components/sheet.svelte'

export { glass, glassAttachment, type GlassOptions, type GlassVariant } from './glisse/core/glass.svelte'
export { createSpring, springing, prefersReducedMotion } from './glisse/core/spring'
export { refract, findBackdrop, refractsBackdrop, GLASS } from './glisse/core/refraction'
export { createLens, lensField, lensMap, distance, shapeOf, REFRACTION, flat } from './glisse/core/lens'

export {
  glassSurface,
  glassSurfaceAttachment,
  lightGlass,
  measureGlass,
  pulseGlass,
  nodGlass,
  GlassSurface,
  GLASS_CSS,
  type GlassMaterial,
  type GlassDroplet,
  type GlassOptics,
  type GlassSurfaceOptions,
} from './engine/surface.svelte'

export { default as GlassPopover } from './components/glass-popover.svelte'
export { default as GlassDropdownMenu, type GlassMenuItem } from './components/glass-dropdown-menu.svelte'
export { default as GlassMenu, type GlassMenuEntry } from './components/glass-menu.svelte'
export { default as GlassDialog } from './components/glass-dialog.svelte'
export { default as GlassSelect, type GlassSelectOption } from './components/glass-select.svelte'
export { default as GlassSearch, type GlassSearchItem } from './components/glass-search.svelte'
export { default as GlassAccordion, type GlassAccordionItem } from './components/glass-accordion.svelte'
export { default as GlassToaster } from './components/glass-toaster.svelte'
export { toast, toasts, type ToastItem, type ToastInput, type ToastVariant } from './components/toast.svelte'

export {
  sweepPage,
  sweepFrom,
  warmSweep,
  pullPage,
  SWEEP,
  SWEEP_CSS,
  type SweepOptions,
  type SweepFrom,
  type SweepLook,
} from './sweep/glass-sweep'

export { getGlassEngine, setGlassTempo, glassTempo, type GlassTempo, type GlassEngine, type GlassView, type GlassLens } from './engine/engine'
