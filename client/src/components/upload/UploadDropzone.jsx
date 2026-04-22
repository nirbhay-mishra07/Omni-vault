import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react'
import { useFileStore } from '../../store/fileStore'
import { formatFileSize, genId } from '../../utils/helpers'
import AIProcessingIndicator from '../ai/AIProcessingIndicator'

import { uploadChunk } from '../../api/files'

async function performUpload(uploadData, fileStoreProps) {
    const { id, fileObj } = uploadData;
    const { updateUpload, addFile } = fileStoreProps;
    
    try {
        updateUpload(id, { progress: 30, status: 'uploading' })
        
        // Java backend is configured to accept the whole file via the chunk endpoint for simplicity.
        const result = await uploadChunk({ 
            fileId: id, 
            chunkIndex: 0, 
            totalChunks: 1, 
            data: fileObj 
        });

        updateUpload(id, { progress: 100, status: 'analyzing' })
        
        // Artificial delay for UX "Analysis", since backed processing is very fast
        await new Promise((r) => setTimeout(r, 800))
        updateUpload(id, { status: 'done' })

        // Retrieve the freshest file list directly from the server!
        if (typeof fileStoreProps.fetchFiles === 'function') {
            fileStoreProps.fetchFiles();
        }

    } catch (err) {
        console.error("Upload failed:", err);
        updateUpload(id, { status: 'error' });
    }
}

export default function UploadDropzone() {
    const { uploads, addUpload, updateUpload } = useFileStore()
    const [error, setError] = useState(null)

    const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
        if (rejectedFiles.length) {
            setError(`${rejectedFiles[0].file.name} — file type not supported or too large.`)
            return
        }
        setError(null)

        // Queue up each file as an "upload" entry
        const newUploads = acceptedFiles.map((file) => ({
            id: genId(),
            name: file.name,
            size: file.size,
            type: file.name.split('.').pop(),
            progress: 0,
            status: 'uploading',   
            fileObj: file // attach File for upload logic
        }))

        newUploads.forEach((u) => addUpload(u))

        // Kick off real uploads concurrently
        newUploads.forEach((u) => performUpload(u, { 
            updateUpload, 
            fetchFiles: useFileStore.getState().fetchFiles 
        }))
    }, [addUpload, updateUpload])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        maxSize: 500 * 1024 * 1024,   // 500 MB
    })

    return (
        <div className="space-y-6">
            {/* ── Drop zone ── */}
            <motion.div
                {...getRootProps()}
                animate={isDragActive
                    ? { borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.06)' }
                    : { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' }
                }
                className="relative rounded-3xl border-2 border-dashed p-12 text-center
                   cursor-pointer transition-colors duration-200 group"
            >
                <input {...getInputProps()} />

                {/* Animated upload icon */}
                <motion.div
                    animate={isDragActive
                        ? { scale: 1.15, y: -4 }
                        : { scale: 1, y: 0 }
                    }
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-vault-gradient/20
                     border border-vault-500/30 flex items-center justify-center
                     group-hover:bg-vault-gradient/30 transition-all"
                >
                    <Upload size={28} className="text-vault-400" />
                </motion.div>

                {isDragActive ? (
                    <p className="text-vault-300 font-semibold text-lg">Release to upload!</p>
                ) : (
                    <>
                        <p className="text-white font-semibold text-lg mb-1">
                            Drag & drop files here
                        </p>
                        <p className="text-slate-400 text-sm mb-4">
                            or click to browse your computer
                        </p>
                        <span className="inline-block px-4 py-2 rounded-xl bg-dark-600 border border-white/10
                             text-sm text-slate-300 font-medium">
                            Browse Files
                        </span>
                        <p className="text-xs text-slate-600 mt-4">Max file size: 500 MB</p>
                    </>
                )}

                {/* Corner glow */}
                {isDragActive && (
                    <div className="absolute inset-0 rounded-3xl pointer-events-none"
                        style={{ boxShadow: 'inset 0 0 60px rgba(14,165,233,0.08)' }} />
                )}
            </motion.div>

            {/* ── Error ── */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10
                       border border-red-500/20 text-red-400 text-sm"
                    >
                        <AlertCircle size={15} />
                        {error}
                        <button onClick={() => setError(null)} className="ml-auto">
                            <X size={14} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Upload queue ── */}
            <AnimatePresence>
                {uploads.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-4 space-y-3"
                    >
                        <h4 className="text-sm font-semibold text-white">Upload Queue</h4>
                        {uploads.map((u) => (
                            <UploadItem key={u.id} upload={u} />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// ── Individual upload row ────────────────────────────────────────────────────
function UploadItem({ upload }) {
    const { status, progress, name, size } = upload

    const statusIcon = {
        uploading: <RefreshCw size={14} className="text-vault-400 animate-spin" />,
        analyzing: <span className="text-ai-400 text-xs font-medium">AI</span>,
        done: <CheckCircle2 size={14} className="text-emerald-400" />,
        error: <AlertCircle size={14} className="text-red-400" />,
    }[status]

    const statusLabel = {
        uploading: `Uploading ${progress}%`,
        analyzing: 'AI analyzing…',
        done: 'Complete',
        error: 'Failed',
    }[status]

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-1.5"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                    {statusIcon}
                    <span className="text-xs font-medium text-white truncate">{name}</span>
                </div>
                <span className="text-xs text-slate-500 flex-shrink-0">
                    {statusLabel} · {formatFileSize(size)}
                </span>
            </div>

            {/* Progress bar */}
            {status !== 'done' && (
                <div className="h-1.5 rounded-full bg-dark-600 overflow-hidden">
                    <motion.div
                        animate={{
                            width: status === 'analyzing' ? '100%' : `${progress}%`,
                        }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className={`h-full rounded-full progress-bar-inner ${status === 'analyzing'
                                ? 'bg-gradient-to-r from-ai-500 to-vault-500'
                                : 'bg-vault-gradient'
                            }`}
                    />
                </div>
            )}

            {/* AI analyzing indicator */}
            {status === 'analyzing' && (
                <div className="pt-1">
                    <AIProcessingIndicator label="AI tagging & summarizing…" size="sm" />
                </div>
            )}
        </motion.div>
    )
}
