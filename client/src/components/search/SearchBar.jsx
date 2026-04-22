import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Sparkles } from 'lucide-react'
import { useFileStore } from '../../store/fileStore'

// Cycle through NL search placeholder hints
const PLACEHOLDERS = [
    'Show shopping receipts from last month…',
    'Find presentations about roadmap 2026…',
    'Get all photos from the annual event…',
    'Search financial reports from Q4…',
    'Show design files edited this week…',
]

export default function SearchBar({ onSearch, autoFocus = false }) {
    const [query, setQuery] = useState('')
    const [placeholderIndex, setPlaceholderIndex] = useState(0)
    const { search } = useFileStore()
    const inputRef = useRef(null)

    // Cycle through placeholder hints
    useEffect(() => {
        const interval = setInterval(() => {
            setPlaceholderIndex((i) => (i + 1) % PLACEHOLDERS.length)
        }, 3000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (autoFocus) inputRef.current?.focus()
    }, [autoFocus])

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!query.trim()) return
        search(query.trim())
        onSearch?.(query.trim())
    }

    const handleClear = () => {
        setQuery('')
        inputRef.current?.focus()
    }

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <motion.div
                whileFocusWithin={{ scale: 1.01 }}
                className="relative flex items-center"
            >
                {/* AI icon */}
                <div className="absolute left-4 flex items-center gap-1.5 pointer-events-none">
                    <motion.div
                        animate={{ rotate: [0, 15, -15, 0] }}
                        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                    >
                        <Sparkles size={16} className="text-ai-400" />
                    </motion.div>
                </div>

                {/* Animated placeholder */}
                <div className="absolute left-10 pointer-events-none select-none overflow-hidden h-full flex items-center">
                    {!query && (
                        <AnimatePresence mode="wait">
                            <motion.span
                                key={placeholderIndex}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.3 }}
                                className="text-slate-500 text-sm"
                            >
                                {PLACEHOLDERS[placeholderIndex]}
                            </motion.span>
                        </AnimatePresence>
                    )}
                </div>

                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full pl-10 pr-24 py-4 rounded-2xl bg-dark-700
                     border border-white/10 focus:border-vault-500/60
                     focus:ring-1 focus:ring-vault-500/30 text-slate-100
                     text-sm transition-all duration-200 focus:outline-none
                     placeholder-transparent"
                    placeholder="Search…"
                />

                {/* Clear button */}
                <AnimatePresence>
                    {query && (
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            onClick={handleClear}
                            className="absolute right-24 p-1.5 rounded-lg text-slate-400
                         hover:text-white transition-colors"
                        >
                            <X size={14} />
                        </motion.button>
                    )}
                </AnimatePresence>

                {/* Search button */}
                <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="absolute right-2 btn-primary py-2 px-4 text-xs"
                >
                    <Search size={13} />
                    Search
                </motion.button>
            </motion.div>
        </form>
    )
}
