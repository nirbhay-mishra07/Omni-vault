import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Eye, EyeOff, Zap, Sparkles, ArrowRight, Loader2 } from 'lucide-react'

// ── Animated floating orbs background ────────────────────────────────────────
function AuroraBackground() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* Primary orbs */}
            <motion.div
                animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-40 -left-20 w-96 h-96 rounded-full
                   bg-vault-600/20 blur-3xl"
            />
            <motion.div
                animate={{ x: [0, -40, 0], y: [0, 30, 0], scale: [1, 0.9, 1] }}
                transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                className="absolute top-1/2 -right-32 w-80 h-80 rounded-full
                   bg-ai-600/20 blur-3xl"
            />
            <motion.div
                animate={{ x: [0, 20, 0], y: [0, -30, 0] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
                className="absolute -bottom-20 left-1/3 w-64 h-64 rounded-full
                   bg-violet-600/15 blur-3xl"
            />
            {/* Grid overlay */}
            <div className="absolute inset-0"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                               linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
                    backgroundSize: '48px 48px',
                }}
            />
        </div>
    )
}

// ── Floating feature pill ─────────────────────────────────────────────────────
function FeaturePill({ icon, text, delay }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full
                 bg-white/5 border border-white/10 text-xs text-slate-400"
        >
            <span>{icon}</span>
            {text}
        </motion.div>
    )
}

export default function AuthPage() {
    const [mode, setMode] = useState('login')   // 'login' | 'signup'
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPwd, setShowPwd] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const { login, signup } = useAuthStore()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            if (mode === 'login') {
                await login(email, password)
            } else {
                await signup(name, email, password)
            }
            navigate('/dashboard')
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen aurora-bg flex items-center justify-center p-4 relative">
            <AuroraBackground />

            <div className="w-full max-w-md relative z-10">
                {/* Brand */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center mb-8"
                >
                    <div className="w-14 h-14 rounded-2xl bg-vault-gradient flex items-center justify-center
                          shadow-glow-blue mb-4">
                        <Zap size={28} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Omni-Vault <span className="text-vault-400">AI</span></h1>
                    <p className="text-slate-500 text-sm mt-1">Intelligent cloud storage, reimagined.</p>

                    {/* Feature pills */}
                    <div className="flex flex-wrap gap-2 justify-center mt-4">
                        <FeaturePill icon="⚡" text="AI-Powered Search" delay={0.3} />
                        <FeaturePill icon="🔒" text="End-to-End Encrypted" delay={0.4} />
                        <FeaturePill icon="☁️" text="Multi-Cloud Storage" delay={0.5} />
                    </div>
                </motion.div>

                {/* Auth card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="glass-card p-8"
                >
                    {/* Tab toggle */}
                    <div className="flex rounded-xl bg-dark-700 p-1 mb-6">
                        {['login', 'signup'].map((m) => (
                            <button
                                key={m}
                                onClick={() => { setMode(m); setError('') }}
                                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${mode === m
                                        ? 'bg-vault-gradient text-white shadow-glow-sm'
                                        : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {m === 'login' ? 'Sign In' : 'Create Account'}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <AnimatePresence>
                            {mode === 'signup' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <label className="block text-xs text-slate-400 mb-1.5 font-medium">Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Alex Johnson"
                                        className="input-field"
                                        required={mode === 'signup'}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div>
                            <label className="block text-xs text-slate-400 mb-1.5 font-medium">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="alex@company.com"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs text-slate-400 mb-1.5 font-medium">Password</label>
                            <div className="relative">
                                <input
                                    type={showPwd ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field pr-10"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPwd(!showPwd)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                                >
                                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        <AnimatePresence>
                            {error && (
                                <motion.p
                                    initial={{ opacity: 0, y: -4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="text-xs text-red-400 bg-red-500/10 border border-red-500/20
                             rounded-xl px-3 py-2"
                                >
                                    {error}
                                </motion.p>
                            )}
                        </AnimatePresence>

                        {/* Submit */}
                        <motion.button
                            type="submit"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={loading}
                            className="w-full btn-primary justify-center py-3 mt-2 disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                                </>
                            ) : (
                                <>
                                    <Sparkles size={15} />
                                    {mode === 'login' ? 'Sign In to Vault' : 'Create Account'}
                                    <ArrowRight size={14} />
                                </>
                            )}
                        </motion.button>
                    </form>

                    {/* Demo hint */}
                    <p className="text-center text-xs text-slate-600 mt-4">
                        Demo: Use any email + password to sign in
                    </p>
                </motion.div>
            </div>
        </div>
    )
}
