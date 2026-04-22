import client from './client'

// ── Auth API endpoints ────────────────────────────────────────────────────────

/**
 * POST /auth/login
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{user, token}>}
 */
export const loginAPI = (email, password) =>
    client.post('/auth/login', { email, password }).then((r) => r.data)

/**
 * POST /auth/signup
 */
export const signupAPI = (name, email, password) =>
    client.post('/auth/signup', { name, email, password }).then((r) => r.data)

/**
 * POST /auth/logout
 */
export const logoutAPI = () =>
    client.post('/auth/logout').then((r) => r.data)
