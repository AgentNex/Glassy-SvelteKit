// Glisse for Svelte 5: Apple's Liquid Glass, drawn with SVG displacement,
// chromatic dispersion and spring physics. MIT.
//
// Port of 0kzh/glisse (Copyright (c) 2026 Kelvin Zhang).

// The material
export { default as Glass } from './components/glass.svelte'

// Controls
export { default as Button } from './components/button.svelte'
export { default as Switch } from './components/switch.svelte'
export { default as Slider } from './components/slider.svelte'
export { default as Progress } from './components/progress.svelte'
export { default as Spinner } from './components/spinner.svelte'
export { default as Input } from './components/input.svelte'
export { default as SearchField } from './components/search-field.svelte'
export { default as Checkbox } from './components/checkbox.svelte'
export { default as RadioGroup, type RadioGroupItem } from './components/radio-group.svelte'
export { default as SegmentedControl, type SegmentedControlItem } from './components/segmented-control.svelte'
export { default as Stepper } from './components/stepper.svelte'
export { default as Combobox, type ComboboxItem } from './components/combobox.svelte'
export { default as Select, type SelectItem } from './components/select.svelte'

// Navigation and layout
export { default as TabBar, type TabBarItem } from './components/tab-bar.svelte'
export { default as Toolbar, type ToolbarItem, type ToolbarEntry } from './components/toolbar.svelte'
export { default as ToolbarTitle } from './components/toolbar-title.svelte'
export { default as ScrollArea } from './components/scroll-area.svelte'
export { default as Sidebar, type SidebarCollapsible } from './components/sidebar.svelte'
export { default as SidebarPanel } from './components/sidebar-panel.svelte'
export { default as SidebarHeader } from './components/sidebar-header.svelte'
export { default as SidebarContent } from './components/sidebar-body.svelte'
export { default as SidebarFooter } from './components/sidebar-footer.svelte'
export { default as SidebarGroup } from './components/sidebar-group.svelte'
export { default as SidebarMenu } from './components/sidebar-menu.svelte'
export { default as SidebarMenuItem } from './components/sidebar-menu-item.svelte'
export { default as SidebarMenuButton } from './components/sidebar-menu-button.svelte'
export { default as SidebarSeparator } from './components/sidebar-separator.svelte'
export { default as SidebarInset } from './components/sidebar-inset.svelte'
export { default as SidebarTrigger } from './components/sidebar-trigger.svelte'
export { useSidebar } from './components/sidebar-use'

// Overlays and menus
export { default as Menu, type MenuItem, type MenuEntry } from './components/menu.svelte'
export { default as ContextMenu } from './components/context-menu.svelte'
export { default as Dialog } from './components/dialog.svelte'
export { default as Modal } from './components/modal.svelte'
export { default as Sheet, type SheetSnapPoint } from './components/sheet.svelte'

// The optical core
export { glass, glassAttachment, type GlassOptions, type GlassVariant } from './core/glass.svelte'
export { createSpring, springing, prefersReducedMotion, type Spring } from './core/spring'
export { refract, findBackdrop, refractsBackdrop, GLASS } from './core/refraction'
export { createLens, lensField, lensMap, distance, shapeOf, REFRACTION, flat, type Lens, type LensOptions, type Shape } from './core/lens'
export { insertStyles } from './core/styles'
