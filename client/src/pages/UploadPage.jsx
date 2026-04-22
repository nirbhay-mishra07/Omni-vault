import { motion } from 'framer-motion'
import { Sparkles, AlertCircle } from 'lucide-react'
import UploadDropzone from '../components/upload/UploadDropzone'
import { useFileStore } from '../store/fileStore'

export default function UploadPage() {
    const { uploads } = useFileStore()
    const done = uploads.filter((u) => u.status === 'done').length
    const active = uploads.filter((u) => u.status === 'uploading' || u.status === 'analyzing').length
    const failed = uploads.filter((u) => u.status === 'error').length

    return (
        <div className="p-6 max-w-3xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h2 className="text-xl font-bold text-white">Upload Files</h2>
                <p className="text-slate-500 text-sm mt-1">
                    Files are analyzed by AI after upload to auto-generate tags and summaries.
                </p>
            </motion.div>

            {/* Upload summary pills */}
            {uploads.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3 mb-6 flex-wrap"
                >
                    {active > 0 && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            bg-vault-500/15 border border-vault-500/30 text-xs text-vault-300">
                            <span className="w-2 h-2 rounded-full bg-vault-400 animate-pulse" />
                            {active} in progress
                        </div>
                    )}
                    {done > 0 && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300">
                            ✓ {done} completed
                        </div>
                    )}
                    {failed > 0 && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            bg-red-500/15 border border-red-500/30 text-xs text-red-300">
                            <AlertCircle size={11} />
                            {failed} failed
                        </div>
                    )}
                </motion.div>
            )}

            {/* Dropzone */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <UploadDropzone />
            </motion.div>

            {/* Tips */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-8 glass-card p-5
                   bg-gradient-to-r from-ai-900/40 to-vault-900/40
                   border border-ai-500/15"
            >
                <div className="flex items-start gap-3">
                    <Sparkles size={16} className="text-ai-400 mt-0.5" />
                    <div>
                        <p className="text-sm font-semibold text-white mb-1.5">AI Processing</p>
                        <ul className="space-y-1 text-xs text-slate-400">
                            <li>• Files are automatically tagged by type, content, and context</li>
                            <li>• AI generates a plain-English summary for every document</li>
                            <li>• Content is indexed for natural language search immediately after upload</li>
                            <li>• Files are encrypted and distributed across your connected cloud providers</li>
                        </ul>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
