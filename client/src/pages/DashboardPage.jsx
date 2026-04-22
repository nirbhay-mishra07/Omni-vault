import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Upload, ArrowRight, Sparkles, Clock, TrendingUp, Star } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useFileStore } from '../store/fileStore'
import StorageUsageChart from '../components/charts/StorageUsageChart'
import FileCard from '../components/file/FileCard'
import FileDetailsPanel from '../components/file/FileDetailsPanel'

// Stagger animation for children
const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
}
const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color = 'vault' }) {
    const gradients = {
        vault: 'from-vault-500/15 to-vault-600/5 border-vault-500/20',
        ai: 'from-ai-500/15 to-ai-600/5 border-ai-500/20',
        green: 'from-emerald-500/15 to-emerald-600/5 border-emerald-500/20',
        amber: 'from-amber-500/15 to-amber-600/5 border-amber-500/20',
    }
    const iconColors = {
        vault: 'text-vault-400 bg-vault-500/20',
        ai: 'text-ai-400 bg-ai-500/20',
        green: 'text-emerald-400 bg-emerald-500/20',
        amber: 'text-amber-400 bg-amber-500/20',
    }
    return (
        <motion.div
            variants={item}
            className={`glass-card p-5 bg-gradient-to-br border ${gradients[color]}`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs text-slate-500 font-medium mb-1">{label}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                    {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
                </div>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconColors[color]}`}>
                    <Icon size={18} />
                </div>
            </div>
        </motion.div>
    )
}

// ── AI suggestion card ────────────────────────────────────────────────────────
function AISuggestion({ file, delay }) {
    const navigate = useNavigate()
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay, duration: 0.4 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate('/files')}
            className="glass-card p-4 cursor-pointer border border-ai-500/10 hover:border-ai-500/30
                 group transition-all duration-200"
        >
            <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-ai-500/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles size={14} className="text-ai-400" />
                </div>
                <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{file.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{file.aiSummary?.slice(0, 60)}…</p>
                </div>
                <ArrowRight size={14} className="text-slate-600 group-hover:text-ai-400 flex-shrink-0 mt-1 transition-colors" />
            </div>
        </motion.div>
    )
}

export default function DashboardPage() {
    const { user } = useAuthStore()
    const { files, getSortedFiles } = useFileStore()
    const navigate = useNavigate()

    const recentFiles = getSortedFiles().slice(0, 4)
    const aiSuggested = files.filter((f) => f.starred).slice(0, 3)
    const starredCount = files.filter((f) => f.starred).length

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* ── Welcome greeting ── */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h2 className="text-xl font-bold text-white">
                    Good {getGreeting()}, <span className="text-vault-400">{user?.name?.split(' ')[0]}</span> 👋
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                    Here's what's happening in your vault today.
                </p>
            </motion.div>

            {/* ── Stat cards ── */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
            >
                <StatCard
                    icon={TrendingUp}
                    label="Storage Used"
                    value={`${user?.storageUsed} GB`}
                    sub={`of ${user?.storageTotal} GB total`}
                    color="vault"
                />
                <StatCard
                    icon={Clock}
                    label="Total Files"
                    value={files.length}
                    sub={`${recentFiles.length} uploaded recently`}
                    color="ai"
                />
                <StatCard
                    icon={Star}
                    label="Starred Files"
                    value={starredCount}
                    sub="Quick access favorites"
                    color="amber"
                />
                <StatCard
                    icon={Sparkles}
                    label="AI Tags"
                    value={files.reduce((n, f) => n + f.tags.length, 0)}
                    sub="Auto-generated metadata"
                    color="green"
                />
            </motion.div>

            {/* ── Main grid ── */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Left 2/3: recent files + quick upload */}
                <div className="xl:col-span-2 space-y-6">
                    {/* Quick upload CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        onClick={() => navigate('/upload')}
                        className="glass-card p-6 cursor-pointer group
                       bg-gradient-to-r from-vault-600/10 to-ai-600/10
                       border border-vault-500/20 hover:border-vault-500/40
                       hover:from-vault-600/15 hover:to-ai-600/15 transition-all duration-300"
                    >
                        <div className="flex items-center gap-4">
                            <motion.div
                                animate={{ y: [0, -4, 0] }}
                                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                                className="w-12 h-12 rounded-2xl bg-vault-gradient flex items-center justify-center shadow-glow-blue"
                            >
                                <Upload size={22} className="text-white" />
                            </motion.div>
                            <div>
                                <p className="text-base font-semibold text-white">Upload New Files</p>
                                <p className="text-sm text-slate-400">Drag & drop or click to select files</p>
                            </div>
                            <ArrowRight
                                size={20}
                                className="ml-auto text-slate-500 group-hover:text-vault-400
                           group-hover:translate-x-1 transition-all duration-200"
                            />
                        </div>
                    </motion.div>

                    {/* Recent files */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-white">Recent Files</h3>
                            <button
                                onClick={() => navigate('/files')}
                                className="text-xs text-vault-400 hover:text-vault-300 transition-colors"
                            >
                                View all →
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {recentFiles.map((f, i) => (
                                <motion.div
                                    key={f.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * i }}
                                >
                                    <FileCard file={f} mode="grid" />
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right 1/3: storage chart + AI suggestions */}
                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 }}
                    >
                        <StorageUsageChart />
                    </motion.div>

                    {/* AI suggestions */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles size={14} className="text-ai-400" />
                            <h3 className="text-sm font-semibold text-white">AI Suggestions</h3>
                        </div>
                        <div className="space-y-2">
                            {aiSuggested.map((f, i) => (
                                <AISuggestion key={f.id} file={f} delay={0.3 + i * 0.1} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating details panel */}
            <FileDetailsPanel />
        </div>
    )
}

function getGreeting() {
    const h = new Date().getHours()
    if (h < 12) return 'morning'
    if (h < 17) return 'afternoon'
    return 'evening'
}
