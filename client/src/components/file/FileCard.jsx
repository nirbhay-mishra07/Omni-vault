import { motion } from 'framer-motion'
import {
    FileText, Image, Video, Music, Archive, Code, File,
    Star, StarOff, Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { formatFileSize, timeAgo, getFileColor, getFileIcon } from '../../utils/helpers'
import { useFileStore } from '../../store/fileStore'
import AITagBadge from '../ai/AITagBadge'

// Map icon name strings to actual components
const ICON_MAP = {
    FileText, Image, Video, Music, Archive, Code, File,
    Presentation: FileText,
    Sheet: FileText,
    Figma: File,
}

function FileIcon({ type, size = 32 }) {
    const iconName = getFileIcon(type)
    const Icon = ICON_MAP[iconName] || File
    const color = getFileColor(type)
    return (
        <div
            className="flex items-center justify-center rounded-xl"
            style={{
                width: size + 16, height: size + 16,
                background: `${color}18`,
                border: `1px solid ${color}30`,
            }}
        >
            <Icon size={size} style={{ color }} />
        </div>
    )
}

function CloudBadge({ provider }) {
    const labels = { aws: 'AWS', gcp: 'GCP', azure: 'Azure' }
    const colors = { aws: 'text-orange-400', gcp: 'text-blue-400', azure: 'text-purple-400' }
    return (
        <span className={`text-xs font-mono ${colors[provider] || 'text-slate-400'}`}>
            {labels[provider] || provider}
        </span>
    )
}

/* ─────────────────────────────────────────────────────────────────────────── */

export default function FileCard({ file, mode = 'grid', onClick }) {
    const { toggleStar, deleteFile, setSelectedFile } = useFileStore()
    const [menuOpen, setMenuOpen] = useState(false)

    const handleClick = () => {
        setSelectedFile(file)
        onClick?.(file)
    }

    if (mode === 'list') {
        return (
            <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                onClick={handleClick}
                className="flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer
                   border border-transparent hover:border-white/[0.06]
                   transition-all duration-200 group"
            >
                <FileIcon type={file.type} size={20} />

                {/* Name + tags */}
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                        {file.tags.slice(0, 2).map((t, i) => (
                            <AITagBadge key={t} tag={t} index={i} />
                        ))}
                    </div>
                </div>

                {/* Provider */}
                <CloudBadge provider={file.provider} />

                {/* Size */}
                <span className="text-xs text-slate-400 w-16 text-right hidden sm:block">
                    {formatFileSize(file.size)}
                </span>

                {/* Date */}
                <span className="text-xs text-slate-500 w-20 text-right hidden md:block">
                    {timeAgo(file.uploadedAt)}
                </span>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); toggleStar(file.id) }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-all"
                    >
                        {file.starred ? <Star size={14} fill="currentColor" /> : <StarOff size={14} />}
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); deleteFile(file.id) }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </motion.div>
        )
    }

    // ── Grid card ──
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -3, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
            onClick={handleClick}
            className="glass-card p-4 cursor-pointer group relative overflow-hidden"
        >
            {/* Subtle gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-vault-500/0 to-ai-500/0
                      group-hover:from-vault-500/5 group-hover:to-ai-500/5
                      transition-all duration-300 rounded-2xl" />

            {/* Top row: icon + actions */}
            <div className="flex items-start justify-between mb-3">
                <FileIcon type={file.type} size={24} />
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); toggleStar(file.id) }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-all"
                    >
                        {file.starred ? <Star size={13} fill="currentColor" /> : <StarOff size={13} />}
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); deleteFile(file.id) }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
                    >
                        <Trash2 size={13} />
                    </button>
                </div>
            </div>

            {/* File name */}
            <p className="text-sm font-medium text-white truncate mb-1">{file.name}</p>

            {/* Meta */}
            <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                <span>{formatFileSize(file.size)}</span>
                <CloudBadge provider={file.provider} />
            </div>

            {/* AI Tags */}
            <div className="flex flex-wrap gap-1">
                {file.tags.slice(0, 3).map((t, i) => (
                    <AITagBadge key={t} tag={t} index={i} />
                ))}
            </div>

            {/* Time */}
            <p className="text-xs text-slate-600 mt-2">{timeAgo(file.uploadedAt)}</p>
        </motion.div>
    )
}
