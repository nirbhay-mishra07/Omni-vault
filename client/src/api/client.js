import axios from 'axios'
import { useAuthStore } from '../store/authStore'

/**
 * Axios instance — all API calls go through here.
 * Base URL points to your backend. Switch to real URL for production.
 */
const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8081/api/v1',
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: attach JWT token ────────────────────────────────────
client.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token
        if (token) config.headers.Authorization = `Bearer ${token}`
        return config
    },
    (error) => Promise.reject(error)
)

// ── Response interceptor: handle 401 (token expired) ────────────────────────
client.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout()
            window.location.href = '/auth'
        }
        return Promise.reject(error)
    }
)

export default client
