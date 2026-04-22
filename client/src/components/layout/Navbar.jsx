import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogOut, Upload, Menu } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { motion } from 'framer-motion'

// Page title map
const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/files': 'File Explorer',
    '/upload': 'Upload Files',
    '/search': 'AI Smart Search',
    '/settings': 'Settings',
}

export default function Navbar({ onMenuClick }) {
    const { user, logout } = useAuthStore()
    const location = useLocation()
    const navigate = useNavigate()
    const title = PAGE_TITLES[location.pathname] || 'Omni-Vault AI'

    const handleLogout = () => {
        logout()
        navigate('/auth')
    }

    return (
        <header className="h-16 flex-shrink-0 flex items-center justify-between
                       px-6 border-b border-white/[0.06] bg-dark-800/60 backdrop-blur-sm">
            {/* ── Left: mobile hamburger + page title ── */}
            <div className="flex items-center gap-4">
                {/* Mobile menu button */}
                <button
                    onClick={onMenuClick}
                    className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                    <Menu size={18} />
                </button>

                <div>
                    <h1 className="text-base font-semibold text-white">{title}</h1>
                    <p className="text-xs text-slate-500 hidden sm:block">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* ── Right: actions ── */}
            <div className="flex items-center gap-2">
                {/* Quick upload */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => navigate('/upload')}
                    className="btn-primary hidden sm:flex"
                >
                    <Upload size={14} />
                    <span>Upload</span>
                </motion.button>

                {/* Notifications */}
                <button className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                    <Bell size={18} />
                    {/* Unread dot */}
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-vault-500 ring-2 ring-dark-800" />
                </button>

                {/* User avatar + logout */}
                <div className="flex items-center gap-2 pl-2 border-l border-white/[0.06]">
                    <div className="w-8 h-8 rounded-full bg-vault-gradient flex items-center justify-center text-white text-xs font-bold">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Logout"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>
        </header>
    )
}
