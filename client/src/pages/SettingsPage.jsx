import { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Cloud, Lock, Brain, Zap, CheckCircle2, XCircle,
    ToggleLeft, ToggleRight, ChevronDown, ChevronUp,
    Server, Shield, Settings, ExternalLink,
} from 'lucide-react'

// ── Reusable toggle switch ────────────────────────────────────────────────────
function Toggle({ enabled, onToggle }) {
    return (
        <button
            onClick={onToggle}
            className={`relative w-10 h-5 rounded-full transition-all duration-300 ${enabled ? 'bg-vault-gradient' : 'bg-dark-500'
                }`}
        >
            <motion.span
                animate={{ x: enabled ? 20 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
            />
        </button>
    )
}

// ── Settings section card ─────────────────────────────────────────────────────
function SettingsSection({ icon: Icon, title, description, children, defaultOpen = true }) {
    const [open, setOpen] = useState(defaultOpen)

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card overflow-hidden"
        >
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-vault-500/15 border border-vault-500/20
                          flex items-center justify-center">
                        <Icon size={17} className="text-vault-400" />
                    </div>
                    <div className="text-left">
                        <p className="text-sm font-semibold text-white">{title}</p>
                        <p className="text-xs text-slate-500">{description}</p>
                    </div>
                </div>
                {open ? <ChevronUp size={15} className="text-slate-500" /> : <ChevronDown size={15} className="text-slate-500" />}
            </button>

            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-t border-white/[0.06] p-5"
                >
                    {children}
                </motion.div>
            )}
        </motion.div>
    )
}

// ── Setting row ───────────────────────────────────────────────────────────────
function SettingRow({ label, description, children }) {
    return (
        <div className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
            <div>
                <p className="text-sm text-white">{label}</p>
                {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
            </div>
            <div className="ml-4 flex-shrink-0">{children}</div>
        </div>
    )
}

// ── Provider row ──────────────────────────────────────────────────────────────
function ProviderRow({ name, region, status, icon }) {
    return (
        <div className="flex items-center gap-3 py-3 border-b border-white/[0.04] last:border-0">
            <div className="w-8 h-8 rounded-lg bg-dark-600 flex items-center justify-center text-sm">
                {icon}
            </div>
            <div className="flex-1">
                <p className="text-sm text-white font-medium">{name}</p>
                <p className="text-xs text-slate-500">{region}</p>
            </div>
            <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${status === 'connected'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                    : 'bg-dark-600 text-slate-500 border border-white/10'
                }`}>
                {status === 'connected'
                    ? <><CheckCircle2 size={11} /> Connected</>
                    : <><XCircle size={11} /> Inactive</>
                }
            </div>
            <button className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
                <ExternalLink size={13} />
            </button>
        </div>
    )
}

export default function SettingsPage() {
    // Toggle states
    const [e2e, setE2e] = useState(true)
    const [zeroKnow, setZeroKnow] = useState(true)
    const [auditLog, setAuditLog] = useState(false)
    const [aiTagging, setAiTagging] = useState(true)
    const [aiSummary, setAiSummary] = useState(true)
    const [aiSearch, setAiSearch] = useState(true)
    const [aiPrivate, setAiPrivate] = useState(false)
    const [chunkUpload, setChunkUpload] = useState(true)
    const [autoResume, setAutoResume] = useState(true)
    const [compress, setCompress] = useState(false)
    const [bandwidth, setBandwidth] = useState(false)

    return (
        <div className="p-6 max-w-3xl mx-auto space-y-4">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2"
            >
                <h2 className="text-xl font-bold text-white">Settings</h2>
                <p className="text-slate-500 text-sm mt-0.5">Manage your vault configuration and preferences.</p>
            </motion.div>

            {/* ── 1. Storage Providers ── */}
            <SettingsSection icon={Cloud} title="Storage Providers" description="Manage connected cloud backends">
                <ProviderRow name="Amazon S3" region="us-east-1 · eu-west-1" status="connected" icon="🟠" />
                <ProviderRow name="Google Cloud Storage" region="us-central1" status="connected" icon="🔵" />
                <ProviderRow name="Azure Blob Storage" region="Southeast Asia" status="inactive" icon="🟣" />
                <button className="mt-4 w-full py-2.5 rounded-xl border border-dashed border-white/10
                           text-xs text-slate-500 hover:text-vault-400 hover:border-vault-500/30
                           transition-all duration-200">
                    + Connect new provider
                </button>
            </SettingsSection>

            {/* ── 2. Encryption ── */}
            <SettingsSection icon={Lock} title="Encryption & Security" description="Control how your data is protected">
                <SettingRow
                    label="End-to-End Encryption"
                    description="Files are encrypted before leaving your device"
                >
                    <Toggle enabled={e2e} onToggle={() => setE2e(!e2e)} />
                </SettingRow>
                <SettingRow
                    label="Zero-Knowledge Mode"
                    description="We never hold your encryption keys"
                >
                    <Toggle enabled={zeroKnow} onToggle={() => setZeroKnow(!zeroKnow)} />
                </SettingRow>
                <SettingRow
                    label="Audit Log"
                    description="Record every file access and operation"
                >
                    <Toggle enabled={auditLog} onToggle={() => setAuditLog(!auditLog)} />
                </SettingRow>

                {/* Encryption info */}
                <div className="mt-4 flex items-center gap-2 px-3 py-2.5 rounded-xl
                        bg-emerald-500/10 border border-emerald-500/20">
                    <Shield size={14} className="text-emerald-400" />
                    <p className="text-xs text-emerald-300">
                        Your vault is secured with AES-256 encryption.
                    </p>
                </div>
            </SettingsSection>

            {/* ── 3. AI Processing ── */}
            <SettingsSection icon={Brain} title="AI Processing" description="Configure how AI analyzes your files">
                <SettingRow
                    label="Automatic Tagging"
                    description="AI generates keyword tags for every file"
                >
                    <Toggle enabled={aiTagging} onToggle={() => setAiTagging(!aiTagging)} />
                </SettingRow>
                <SettingRow
                    label="AI Summaries"
                    description="Generate natural language summaries for documents"
                >
                    <Toggle enabled={aiSummary} onToggle={() => setAiSummary(!aiSummary)} />
                </SettingRow>
                <SettingRow
                    label="AI Smart Search"
                    description="Enable vector search for natural language queries"
                >
                    <Toggle enabled={aiSearch} onToggle={() => setAiSearch(!aiSearch)} />
                </SettingRow>
                <SettingRow
                    label="Privacy Mode"
                    description="Process files on-device only (slower but private)"
                >
                    <Toggle enabled={aiPrivate} onToggle={() => setAiPrivate(!aiPrivate)} />
                </SettingRow>

                {/* Model info */}
                <div className="mt-4 flex items-center justify-between px-3 py-2.5 rounded-xl
                        bg-dark-700">
                    <div className="flex items-center gap-2">
                        <Server size={13} className="text-ai-400" />
                        <p className="text-xs text-slate-400">AI Model</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-200 font-medium">Gemini Pro 1.5</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                </div>
            </SettingsSection>

            {/* ── 4. Upload Optimization ── */}
            <SettingsSection icon={Zap} title="Upload Optimization" description="Performance and bandwidth settings">
                <SettingRow
                    label="Chunked Upload"
                    description="Split large files into chunks for reliable uploads"
                >
                    <Toggle enabled={chunkUpload} onToggle={() => setChunkUpload(!chunkUpload)} />
                </SettingRow>
                <SettingRow
                    label="Auto-Resume"
                    description="Automatically resume failed or interrupted uploads"
                >
                    <Toggle enabled={autoResume} onToggle={() => setAutoResume(!autoResume)} />
                </SettingRow>
                <SettingRow
                    label="Smart Compression"
                    description="Compress files before upload to save bandwidth"
                >
                    <Toggle enabled={compress} onToggle={() => setCompress(!compress)} />
                </SettingRow>
                <SettingRow
                    label="Bandwidth Throttle"
                    description="Limit upload speed to avoid congestion"
                >
                    <Toggle enabled={bandwidth} onToggle={() => setBandwidth(!bandwidth)} />
                </SettingRow>

                {/* Chunk size slider */}
                <div className="mt-4">
                    <div className="flex justify-between text-xs text-slate-400 mb-2">
                        <span>Chunk Size</span>
                        <span className="text-white font-medium">8 MB</span>
                    </div>
                    <input
                        type="range" min={1} max={64} defaultValue={8}
                        className="w-full h-1.5 rounded-full bg-dark-500 accent-vault-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-slate-600 mt-1">
                        <span>1 MB</span>
                        <span>64 MB</span>
                    </div>
                </div>
            </SettingsSection>

            {/* Save button */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-end pt-2"
            >
                <button className="btn-primary px-8 py-3">
                    <Settings size={14} />
                    Save Settings
                </button>
            </motion.div>
        </div>
    )
}
