// ── File size formatter ───────────────────────────────────────────────────────
export function formatFileSize(bytes) {
    if (bytes === 0) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`
}

// ── Relative time ─────────────────────────────────────────────────────────────
export function timeAgo(dateString) {
    const date = new Date(dateString)
    const now = new Date()
    const diff = Math.floor((now - date) / 1000)
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── File type → icon name mapping ─────────────────────────────────────────────
export function getFileIcon(type) {
    const map = {
        pdf: 'FileText', docx: 'FileText', doc: 'FileText',
        pptx: 'Presentation', ppt: 'Presentation',
        xlsx: 'Sheet', xls: 'Sheet', csv: 'Sheet',
        jpg: 'Image', jpeg: 'Image', png: 'Image', gif: 'Image', webp: 'Image', svg: 'Image',
        mp4: 'Video', mov: 'Video', avi: 'Video', mkv: 'Video',
        mp3: 'Music', wav: 'Music',
        zip: 'Archive', rar: 'Archive', tar: 'Archive', gz: 'Archive',
        fig: 'Figma', sketch: 'Figma',
        js: 'Code', jsx: 'Code', ts: 'Code', tsx: 'Code', py: 'Code', html: 'Code', css: 'Code',
    }
    return map[type?.toLowerCase()] || 'File'
}

// ── File type → color mapping ──────────────────────────────────────────────────
export function getFileColor(type) {
    const map = {
        pdf: '#ef4444', docx: '#3b82f6', doc: '#3b82f6',
        pptx: '#f97316', ppt: '#f97316',
        xlsx: '#22c55e', xls: '#22c55e', csv: '#22c55e',
        jpg: '#a78bfa', jpeg: '#a78bfa', png: '#a78bfa', gif: '#a78bfa',
        mp4: '#ec4899', mov: '#ec4899',
        mp3: '#f59e0b', wav: '#f59e0b',
        zip: '#6b7280', rar: '#6b7280',
        fig: '#8b5cf6',
        js: '#fbbf24', jsx: '#38bdf8', ts: '#38bdf8', tsx: '#60a5fa',
    }
    return map[type?.toLowerCase()] || '#6b7280'
}

// ── Generate unique ID ─────────────────────────────────────────────────────────
export function genId() {
    return Math.random().toString(36).slice(2, 9)
}
