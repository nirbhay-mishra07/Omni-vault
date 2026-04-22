import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    LayoutDashboard, FolderOpen, Upload, Search,
    Settings, ChevronLeft, ChevronRight, Zap,
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useState } from 'react'

const NAV_ITEMS = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/files', icon: FolderOpen, label: 'File Explorer' },
    { to: '/upload', icon: Upload, label: 'Upload' },
    { to: '/search', icon: Search, label: 'AI Search' },
    { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ collapsed, setCollapsed }) {
    const { user } = useAuthStore()
    const storagePercent = user ? (user.storageUsed / user.storageTotal) * 100 : 0

    return (
        <motion.aside
            animate={{ width: collapsed ? 72 : 240 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="relative flex flex-col h-screen bg-dark-800 border-r border-white/[0.06] overflow-hidden flex-shrink-0"
        >
            {/* ── Logo ── */}
            <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-vault-gradient flex items-center justify-center shadow-glow-blue">
                    <Zap size={16} className="text-white" />
                </div>
                <AnimatePresence>
                    {!collapsed && (
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="font-bold text-white text-sm whitespace-nowrap"
                        >
                            Omni-Vault <span className="text-vault-400">AI</span>
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>

            {/* ── Navigation ── */}
            <nav className="flex-1 px-2 py-4 space-y-1 overflow-hidden">
                {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            isActive ? 'sidebar-link-active' : 'sidebar-link'
                        }
                    >
                        <Icon size={18} className="flex-shrink-0" />
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                    className="whitespace-nowrap"
                                >
                                    {label}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </NavLink>
                ))}
            </nav>

            {/* ── Storage usage mini-gauge ── */}
            {user && (
                <div className={`px-3 pb-3 ${collapsed ? 'hidden' : 'block'}`}>
                    <div className="glass-card p-3 space-y-2">
                        <div className="flex justify-between text-xs text-slate-400">
                            <span>Storage</span>
                            <span className="text-white font-medium">
                                {user.storageUsed}GB / {user.storageTotal}GB
                            </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-dark-600 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${storagePercent}%` }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className="h-full rounded-full bg-vault-gradient"
                            />
                        </div>
                        <p className="text-xs text-slate-500">{(100 - storagePercent).toFixed(0)}% free</p>
                    </div>
                </div>
            )}

            {/* ── User avatar section ── */}
            {user && (
                <div className="px-3 pb-4 border-t border-white/[0.06] pt-3">
                    <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
                        <div className="w-8 h-8 rounded-full bg-vault-gradient flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="min-w-0"
                                >
                                    <p className="text-xs font-medium text-white truncate">{user.name}</p>
                                    <p className="text-xs text-slate-500 truncate">{user.plan} Plan</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* ── Collapse toggle ── */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute top-5 -right-3 w-6 h-6 rounded-full bg-dark-600 border border-white/10
                   flex items-center justify-center text-slate-400 hover:text-white
                   hover:bg-dark-500 transition-all duration-200 z-10"
            >
                {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
            </button>
        </motion.aside>
    )
}
