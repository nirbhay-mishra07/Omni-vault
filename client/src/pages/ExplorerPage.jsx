import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutGrid, List, SlidersHorizontal, FolderOpen } from 'lucide-react'
import { useFileStore } from '../store/fileStore'
import FileCard from '../components/file/FileCard'
import FileDetailsPanel from '../components/file/FileDetailsPanel'
import FilePreviewModal from '../components/file/FilePreviewModal'

const FILE_TYPES = ['all', 'pdf', 'jpg', 'png', 'mp4', 'docx', 'pptx', 'zip']
const SORT_OPTIONS = [
    { value: 'date', label: 'Date' },
    { value: 'name', label: 'Name' },
    { value: 'size', label: 'Size' },
]

export default function ExplorerPage() {
    const {
        viewMode, setViewMode,
        sortBy, setSortBy,
        filterType, setFilterType,
        getSortedFiles,
    } = useFileStore()

    const [previewFile, setPreviewFile] = useState(null)
    const files = getSortedFiles()

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-wrap items-center justify-between gap-4 mb-6"
            >
                <div>
                    <h2 className="text-xl font-bold text-white">File Explorer</h2>
                    <p className="text-slate-500 text-sm mt-0.5">
                        {files.length} files · AI-tagged and ready to search
                    </p>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 flex-wrap">
                    {/* Sort */}
                    <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-dark-700 border border-white/10">
                        <SlidersHorizontal size={13} className="text-slate-400" />
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="text-xs text-slate-300 bg-transparent border-none outline-none cursor-pointer"
                        >
                            {SORT_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value} className="bg-dark-700">{o.label}</option>
                            ))}
                        </select>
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
            </motion.div>

            {/* File type filter chips */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="flex gap-2 flex-wrap mb-6"
            >
                {FILE_TYPES.map((type) => (
                    <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${filterType === type
                                ? 'bg-vault-gradient text-white shadow-glow-sm'
                                : 'bg-dark-700 text-slate-400 hover:text-white border border-white/10 hover:border-white/20'
                            }`}
                    >
                        {type === 'all' ? 'All Files' : `.${type}`}
                    </button>
                ))}
            </motion.div>

            {/* List header for list mode */}
            {viewMode === 'list' && (
                <div className="flex items-center gap-4 px-4 pb-2 mb-1 text-xs font-medium text-slate-500 uppercase tracking-wider">
                    <span className="flex-1">Name</span>
                    <span className="w-16 text-center hidden sm:block">Provider</span>
                    <span className="w-16 text-right hidden sm:block">Size</span>
                    <span className="w-20 text-right hidden md:block">Modified</span>
                    <span className="w-16" />
                </div>
            )}

            {/* Files */}
            <AnimatePresence mode="wait">
                {files.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center py-24"
                    >
                        <FolderOpen size={48} className="text-slate-700 mb-3" />
                        <p className="text-slate-500">No files match this filter.</p>
                    </motion.div>
                ) : viewMode === 'grid' ? (
                    <motion.div
                        key="grid"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                    >
                        {files.map((f, i) => (
                            <motion.div
                                key={f.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.04 }}
                            >
                                <FileCard
                                    file={f}
                                    mode="grid"
                                    onClick={() => setPreviewFile(f)}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="glass-card divide-y divide-white/[0.04] overflow-hidden"
                    >
                        {files.map((f, i) => (
                            <motion.div
                                key={f.id}
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.03 }}
                            >
                                <FileCard
                                    file={f}
                                    mode="list"
                                    onClick={() => setPreviewFile(f)}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* File details panel (slide-in) */}
            <FileDetailsPanel />

            {/* Preview modal */}
            {previewFile && (
                <FilePreviewModal
                    file={previewFile}
                    onClose={() => setPreviewFile(null)}
                />
            )}
        </div>
    )
}
