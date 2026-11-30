import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MAX_QTY } from '../lib/constants.js'

function clampQty(qty, stock) {
  const ceiling = Math.min(MAX_QTY, Number(stock) || 0)
  return Math.max(1, Math.min(Number(qty) || 1, ceiling))
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (dish, qty = 1) => {
        if (!dish?.available || dish.stock <= 0) {
          return { ok: false, message: `${dish?.name ?? 'That dish'} is sold out right now.` }
        }

        const existing = get().items.find((item) => item.id === dish.id)
        const currentQty = existing?.qty ?? 0
        const requested = currentQty + Number(qty || 1)
        const capped = clampQty(requested, dish.stock)

        const line = {
          id: dish.id,
          name: dish.name,
          slug: dish.slug,
          price: dish.price,
          image: dish.image,
          stock: dish.stock,
          qty: capped,
        }

        set((state) => ({
          items: existing
            ? state.items.map((item) => (item.id === dish.id ? line : item))
            : [...state.items, line],
        }))

        if (capped < requested) {
          return {
            ok: false,
            message: `Only ${capped} of ${dish.name} can be ordered. Your bag was updated.`,
          }
        }
        return { ok: true }
      },

      updateQty: (id, qty) => {
        const line = get().items.find((item) => item.id === id)
        if (!line) return { ok: false, message: 'That item is no longer in your bag.' }

        const capped = clampQty(qty, line.stock)
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, qty: capped } : item,
          ),
        }))

        if (capped !== Number(qty)) {
          return { ok: false, message: `Only ${capped} of ${line.name} can be ordered.` }
        }
        return { ok: true }
      },

      removeItem: (id) => {
        set((state) => ({ items: state.items.filter((item) => item.id !== id) }))
      },

      clearCart: () => set({ items: [] }),

      count: () => get().items.reduce((sum, item) => sum + item.qty, 0),
    }),
    { name: 'fos.cart' },
  ),
)
