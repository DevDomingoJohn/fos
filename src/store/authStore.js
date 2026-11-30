import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api, { setAuthToken } from '../api/client.js'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login: async (credentials) => {
        const { data } = await api.post('/auth/login', credentials)
        setAuthToken(data.token)
        set({ user: data.user, token: data.token })
        return data.user
      },

      loginAdmin: async (credentials) => {
        const { data } = await api.post('/auth/login', { ...credentials, scope: 'admin' })
        setAuthToken(data.token)
        set({ user: data.user, token: data.token })
        return data.user
      },

      register: async (payload) => {
        const { data } = await api.post('/auth/register', payload)
        return data.user
      },

      updateProfile: async (payload) => {
        const { data } = await api.patch('/users/me', payload)
        set({ user: data.user })
        return data.user
      },

      logout: () => {
        setAuthToken(null)
        set({ user: null, token: null })
      },

      isAdmin: () => get().user?.role === 'admin',
    }),
    {
      name: 'fos.auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) setAuthToken(state.token)
      },
    },
  ),
)

setAuthToken(useAuthStore.getState().token)
