import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Download, ZoomIn } from 'lucide-react'
import { useFileStore } from '../../store/fileStore'
import { formatFileSize, getFileColor } from '../../utils/helpers'
import AITagBadge from '../ai/AITagBadge'
import { useEffect } from 'react'

export default function FilePreviewModal({ file, onClose }) {
    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(file?.type?.toLowerCase())
    const isVideo = ['mp4', 'mov', 'webm'].includes(file?.type?.toLowerCase())

    // Close on Escape key
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose?.() }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [onClose])

    if (!file) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            >
                <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-2xl bg-dark-800 rounded-3xl
                     border border-white/[0.08] overflow-hidden shadow-2xl"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                        <div>
                            <p className="text-sm font-semibold text-white truncate max-w-xs">{file.name}</p>
                            <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className="btn-ghost p-2">
                                <Download size={15} />
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Preview area */}
                    <div className="flex items-center justify-center bg-dark-900 min-h-64 max-h-96">
                        {isImage ? (
                            <div className="flex items-center justify-center p-8 text-slate-500 text-sm">
                                <ZoomIn size={48} className="opacity-20 mx-auto mb-2" />
                                <p className="text-center">Image preview would display here<br />
                                    <span className="text-xs text-slate-600">(connect to real file URL in production)</span>
                                </p>
                            </div>
                        ) : isVideo ? (
                            <div className="flex flex-col items-center justify-center p-8 text-slate-500 text-sm">
                                <span className="text-6xl mb-3">🎬</span>
                                <p className="text-center">Video player would display here</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-12">
                                <div
                                    className="w-24 h-24 rounded-3xl flex items-center justify-center mb-4 text-3xl font-bold"
                                    style={{
                                        background: `${getFileColor(file.type)}20`,
                                        border: `2px solid ${getFileColor(file.type)}40`,
                                        color: getFileColor(file.type),
                                    }}
                                >
                                    {file.type?.toUpperCase().slice(0, 3)}
                                </div>
                                <p className="text-slate-400 text-sm">No preview available</p>
                                <button className="btn-primary mt-4 text-xs">
                                    <Download size={13} />
                                    Download to view
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Footer: AI tags */}
                    <div className="px-6 py-4 border-t border-white/[0.06]">
                        <p className="text-xs text-slate-500 mb-2">AI Tags</p>
                        <div className="flex flex-wrap gap-1.5">
                            {file.tags.map((t, i) => (
                                <AITagBadge key={t} tag={t} index={i} />
                            ))}
                        </div>
                        {file.aiSummary && (
                            <p className="text-xs text-slate-400 mt-3 leading-relaxed">{file.aiSummary}</p>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}
