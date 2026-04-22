import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useFileStore } from '../../store/fileStore'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

const pageVariants = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
}

const pageTransition = { duration: 0.25, ease: 'easeOut' }

export default function AppShell() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
    const location = useLocation()
    const { fetchFiles } = useFileStore()

    useEffect(() => {
        fetchFiles()
    }, [fetchFiles])

    return (
        <div className="flex h-screen overflow-hidden bg-dark-900">
            {/* ── Desktop Sidebar ── */}
            <div className="hidden md:flex">
                <Sidebar
                    collapsed={sidebarCollapsed}
                    setCollapsed={setSidebarCollapsed}
                />
            </div>

            {/* ── Mobile sidebar overlay ── */}
            <AnimatePresence>
                {mobileSidebarOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileSidebarOpen(false)}
                            className="fixed inset-0 z-40 bg-black/60 md:hidden"
                        />
                        <motion.div
                            initial={{ x: -240 }}
                            animate={{ x: 0 }}
                            exit={{ x: -240 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                            className="fixed inset-y-0 left-0 z-50 md:hidden"
                        >
                            <Sidebar
                                collapsed={false}
                                setCollapsed={() => setMobileSidebarOpen(false)}
                            />
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* ── Main column ── */}
            <div className="flex flex-col flex-1 overflow-hidden">
                <Navbar onMenuClick={() => setMobileSidebarOpen(true)} />

                {/* ── Page content with animated transitions ── */}
                <main className="flex-1 overflow-y-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            variants={pageVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={pageTransition}
                            className="h-full"
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    )
}
