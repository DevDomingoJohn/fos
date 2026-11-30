import { create } from 'zustand'

let nextId = 0

export const useToastStore = create((set) => ({
  toasts: [],

  push: ({ title, description, tone = 'default' }) => {
    const id = ++nextId
    set((state) => ({ toasts: [...state.toasts, { id, title, description, tone }] }))
    window.setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
    }, 4500)
    return id
  },

  dismiss: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
  },
}))

export const toast = {
  success: (title, description) =>
    useToastStore.getState().push({ title, description, tone: 'success' }),
  error: (title, description) =>
    useToastStore.getState().push({ title, description, tone: 'error' }),
  info: (title, description) =>
    useToastStore.getState().push({ title, description, tone: 'default' }),
}
