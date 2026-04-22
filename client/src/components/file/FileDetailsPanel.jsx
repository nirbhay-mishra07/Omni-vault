import { motion, AnimatePresence } from 'framer-motion'
import {
    X, Download, Calendar, HardDrive, Tag, Cpu,
    CheckCircle2, Cloud, Star
} from 'lucide-react'
import { useFileStore } from '../../store/fileStore'
import { formatFileSize, timeAgo, getFileColor } from '../../utils/helpers'
import AITagBadge from '../ai/AITagBadge'

const CLOUD_NODES = [
    { label: 'AWS US-East', active: true },
    { label: 'GCP EU-West', active: true },
    { label: 'Azure SEA', active: false },
]

export default function FileDetailsPanel() {
    const { selectedFile, setSelectedFile, toggleStar } = useFileStore()

    return (
        <AnimatePresence>
            {selectedFile && (
                <>
                    {/* Backdrop on mobile */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedFile(null)}
                        className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                    />

                    {/* Panel */}
                    <motion.aside
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 280, damping: 30 }}
                        className="fixed right-0 top-0 h-full w-80 z-40
                       bg-dark-800 border-l border-white/[0.06]
                       overflow-y-auto flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
                            <h2 className="text-sm font-semibold text-white">File Details</h2>
                            <button
                                onClick={() => setSelectedFile(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white
                           hover:bg-white/5 transition-all"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* File icon hero */}
                        <div className="flex flex-col items-center py-8 px-4 border-b border-white/[0.06]"
                            style={{ background: `${getFileColor(selectedFile.type)}08` }}>
                            <div
                                className="w-20 h-20 rounded-3xl flex items-center justify-center mb-3 text-4xl font-bold"
                                style={{
                                    background: `${getFileColor(selectedFile.type)}20`,
                                    border: `2px solid ${getFileColor(selectedFile.type)}40`,
                                    color: getFileColor(selectedFile.type),
                                }}
                            >
                                {selectedFile.type?.toUpperCase().slice(0, 3)}
                            </div>
                            <p className="text-sm font-semibold text-white text-center break-all">
                                {selectedFile.name}
                            </p>
                            <button
                                onClick={() => toggleStar(selectedFile.id)}
                                className={`mt-2 flex items-center gap-1 text-xs transition-colors ${selectedFile.starred ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400'
                                    }`}
                            >
                                <Star size={12} fill={selectedFile.starred ? 'currentColor' : 'none'} />
                                {selectedFile.starred ? 'Starred' : 'Add star'}
                            </button>
                        </div>

                        {/* Meta section */}
                        <div className="p-4 space-y-4 flex-1">

                            {/* Basic info */}
                            <Section icon={HardDrive} label="File Info">
                                <Row k="Size" v={formatFileSize(selectedFile.size)} />
                                <Row k="Type" v={selectedFile.type?.toUpperCase()} />
                                <Row k="Provider" v={selectedFile.provider?.toUpperCase()} />
                                <Row k="Uploaded" v={timeAgo(selectedFile.uploadedAt)} />
                            </Section>

                            {/* AI Tags */}
                            <Section icon={Tag} label="AI-Generated Tags">
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {selectedFile.tags.map((t, i) => (
                                        <AITagBadge key={t} tag={t} index={i} />
                                    ))}
                                </div>
                            </Section>

                            {/* AI Summary */}
                            <Section icon={Cpu} label="AI Summary">
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    {selectedFile.aiSummary}
                                </p>
                            </Section>

                            {/* Cloud distribution */}
                            <Section icon={Cloud} label="Cloud Distribution">
                                <div className="space-y-2">
                                    {CLOUD_NODES.map((node) => (
                                        <div key={node.label} className="flex items-center justify-between">
                                            <span className="text-xs text-slate-400">{node.label}</span>
                                            {node.active ? (
                                                <CheckCircle2 size={13} className="text-emerald-400" />
                                            ) : (
                                                <span className="text-xs text-slate-600">–</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </Section>
                        </div>

                        {/* Download action */}
                        <div className="p-4 border-t border-white/[0.06]">
                            <button className="w-full btn-primary justify-center">
                                <Download size={14} />
                                Download File
                            </button>
                        </div>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    )
}

function Section({ icon: Icon, label, children }) {
    return (
        <div>
            <div className="flex items-center gap-1.5 mb-2">
                <Icon size={13} className="text-vault-400" />
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    {label}
                </span>
            </div>
            <div className="pl-1">{children}</div>
        </div>
    )
}

function Row({ k, v }) {
    return (
        <div className="flex justify-between py-1 border-b border-white/[0.04] last:border-0">
            <span className="text-xs text-slate-500">{k}</span>
            <span className="text-xs text-slate-200 font-medium">{v}</span>
        </div>
    )
}
