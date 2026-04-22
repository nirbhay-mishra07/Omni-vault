import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loginAPI, signupAPI } from '../api/auth'

/**
 * Auth store — persisted to localStorage so sessions survive refresh.
 * Now connected to real Java Spring Boot backend.
 */
export const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            token: null,

            // ── Real login via backend API ──────────────────────────────────
            login: async (email, password) => {
                if (!email || !password) throw new Error('Email and password required')

                const data = await loginAPI(email, password)
                set({ user: data.user, token: data.token })
                return data.user
            },

            // ── Real signup via backend API ─────────────────────────────────
            signup: async (name, email, password) => {
                if (!name || !email || !password) throw new Error('All fields required')

                const data = await signupAPI(name, email, password)
                set({ user: data.user, token: data.token })
                return data.user
            },

            logout: () => set({ user: null, token: null }),

            updateUser: (data) => set((s) => ({ user: { ...s.user, ...data } })),
        }),
        { name: 'omni-vault-auth' }
    )
)
