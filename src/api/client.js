import axios from 'axios'
import mockAdapter from './mock/adapter.js'

let authToken = null

export function setAuthToken(token) {
  authToken = token ?? null
}

const backendUrl = import.meta.env.VITE_API_URL
const useMockApi = !backendUrl

const api = axios.create({
  baseURL: useMockApi ? 'https://fos.mock/api' : backendUrl,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  ...(useMockApi ? { adapter: mockAdapter } : {}),
})

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && authToken) {
      authToken = null
      window.dispatchEvent(new Event('fos:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export const usingMockApi = useMockApi

export default api
