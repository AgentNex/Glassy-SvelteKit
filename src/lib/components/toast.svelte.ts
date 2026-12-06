export type ToastVariant = 'default' | 'success' | 'error'

export type ToastItem = {
  id: number
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

export type ToastInput = Omit<ToastItem, 'id'>

class ToastStore {
  items = $state<ToastItem[]>([])
  private next = 0

  push(input: ToastInput) {
    const id = ++this.next
    const item: ToastItem = { duration: 4000, variant: 'default', ...input, id }
    this.items = [...this.items, item]
    if (item.duration && item.duration > 0) {
      setTimeout(() => this.dismiss(id), item.duration)
    }
    return id
  }

  dismiss(id: number) {
    this.items = this.items.filter((item) => item.id !== id)
  }

  clear() {
    this.items = []
  }
}

export const toasts = new ToastStore()

/** Shows a toast from anywhere: `toast('Saved')` or `toast({ title, description, variant })`. */
export function toast(input: string | ToastInput) {
  return toasts.push(typeof input === 'string' ? { title: input } : input)
}
