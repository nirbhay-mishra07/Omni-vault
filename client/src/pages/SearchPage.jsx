import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, LayoutGrid, List } from 'lucide-react'
import { useFileStore } from '../store/fileStore'
import SearchBar from '../components/search/SearchBar'
import AIProcessingIndicator from '../components/ai/AIProcessingIndicator'
import FileCard from '../components/file/FileCard'
import FileDetailsPanel from '../components/file/FileDetailsPanel'

// Example NL queries the user can click to try
const EXAMPLE_QUERIES = [
    'Shopping receipts from last month',
    'Financial reports Q4 2026',
    'Design files this week',
    'Team photos from annual event',
]

export default function SearchPage() {
    const { isSearching, searchResults, searchQuery, search } = useFileStore()
    const [viewMode, setViewMode] = useState('grid')
    const hasResults = searchResults.length > 0

    return (
        <div className="p-6 max-w-5xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h2 className="text-xl font-bold text-white mb-1">AI Smart Search</h2>
                <p className="text-slate-500 text-sm">
                    Ask in plain English — AI understands context, not just keywords.
                </p>
            </motion.div>

            {/* Search input */}
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-5"
            >
                <SearchBar autoFocus />
            </motion.div>

            {/* Example queries */}
            {!hasResults && !isSearching && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                >
                    <p className="text-xs text-slate-500 mb-3">Try asking:</p>
                    <div className="flex flex-wrap gap-2">
                        {EXAMPLE_QUERIES.map((q, i) => (
                            <motion.button
                                key={q}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 + i * 0.05 }}
                                whileHover={{ scale: 1.03 }}
                                onClick={() => search(q)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl
                             glass-card text-xs text-slate-400 hover:text-vault-300
                             hover:border-vault-500/30 transition-all duration-200"
                            >
                                <Sparkles size={10} className="text-ai-400" />
                                {q}
                            </motion.button>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* AI searching indicator */}
            <AnimatePresence>
                {isSearching && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-col items-center py-16 gap-4"
                    >
                        <AIProcessingIndicator label="Searching your vault with AI…" size="lg" />
                        <p className="text-xs text-slate-500">
                            Analyzing context for: <em className="text-slate-300">"{searchQuery}"</em>
                        </p>
                        {/* Animated search wave */}
                        <div className="flex gap-1 mt-2">
                            {Array.from({ length: 12 }).map((_, i) => (
                                <motion.div
                                    key={i}
                                    animate={{ scaleY: [0.3, 1, 0.3] }}
                                    transition={{
                                        repeat: Infinity, duration: 1, delay: i * 0.08, ease: 'easeInOut',
                                    }}
                                    className="w-1 rounded-full bg-gradient-to-t from-vault-500 to-ai-500"
                                    style={{ height: 24 }}
                                />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Results */}
            <AnimatePresence>
                {hasResults && !isSearching && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {/* Results header */}
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Sparkles size={13} className="text-ai-400" />
                                <p className="text-sm text-slate-300">
                                    <span className="text-white font-semibold">{searchResults.length}</span> results for{' '}
                                    <em className="text-vault-300">"{searchQuery}"</em>
                                </p>
                            </div>
                            {/* View toggle */}
                            <div className="flex gap-1 p-1 rounded-xl bg-dark-700">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-dark-500 text-white' : 'text-slate-500 hover:text-white'
                                        }`}
                                >
                                    <LayoutGrid size={14} />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-dark-500 text-white' : 'text-slate-500 hover:text-white'
                                        }`}
                                >
                                    <List size={14} />
                                </button>
                            </div>
                        </div>

                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {searchResults.map((f, i) => (
                                    <motion.div
                                        key={f.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.06 }}
                                    >
                                        <FileCard file={f} mode="grid" />
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="glass-card divide-y divide-white/[0.04]">
                                {searchResults.map((f, i) => (
                                    <motion.div
                                        key={f.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <FileCard file={f} mode="list" />
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* No results / empty state */}
            {!hasResults && !isSearching && !searchQuery && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center py-20 text-center"
                >
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-ai-900/60 to-vault-900/60
                          border border-ai-500/20 flex items-center justify-center mb-4">
                        <Sparkles size={32} className="text-ai-400/60" />
                    </div>
                    <p className="text-slate-400 font-medium">Your AI-powered vault search</p>
                    <p className="text-slate-600 text-sm mt-1 max-w-xs">
                        Type any question or description above to find files using natural language.
                    </p>
                </motion.div>
            )}

            <FileDetailsPanel />
        </div>
    )
}
