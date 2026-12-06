import { getContext } from 'svelte'
import type { SidebarContext } from './sidebar.svelte'

/** The sidebar around the calling component. Throws outside one, as upstream's does. */
export function useSidebar(): SidebarContext {
  const sidebar = getContext<SidebarContext>('glisse-sidebar')
  if (!sidebar) throw new Error('useSidebar must be used within a Sidebar')
  return sidebar
}
