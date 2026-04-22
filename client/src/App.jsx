import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore } from './store/authStore'
import AppShell from './components/layout/AppShell'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import UploadPage from './pages/UploadPage'
import SearchPage from './pages/SearchPage'
import ExplorerPage from './pages/ExplorerPage'
import SettingsPage from './pages/SettingsPage'

// ─── Protected route wrapper ────────────────────────────────────────────────
function PrivateRoute({ children }) {
    const { user } = useAuthStore()
    return user ? children : <Navigate to="/auth" replace />
}

export default function App() {
    // Force dark mode on <html>
    document.documentElement.classList.add('dark')

    return (
        <BrowserRouter>
            <AnimatePresence mode="wait">
                <Routes>
                    {/* Public */}
                    <Route path="/auth" element={<AuthPage />} />

                    {/* Protected — all wrapped in the persistent AppShell */}
                    <Route
                        path="/"
                        element={
                            <PrivateRoute>
                                <AppShell />
                            </PrivateRoute>
                        }
                    >
                        <Route index element={<Navigate to="/dashboard" replace />} />
                        <Route path="dashboard" element={<DashboardPage />} />
                        <Route path="upload" element={<UploadPage />} />
                        <Route path="search" element={<SearchPage />} />
                        <Route path="files" element={<ExplorerPage />} />
                        <Route path="settings" element={<SettingsPage />} />
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </AnimatePresence>
        </BrowserRouter>
    )
}
