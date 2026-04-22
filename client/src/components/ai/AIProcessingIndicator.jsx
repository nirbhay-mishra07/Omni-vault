import { motion } from 'framer-motion'
import { Brain, Sparkles } from 'lucide-react'

/**
 * AIProcessingIndicator — animated "AI is thinking" UI element.
 * Used after file upload and during search.
 *
 * Props:
 *   label  — custom text (default: "AI analyzing…")
 *   size   — 'sm' | 'md' | 'lg'
 */
export default function AIProcessingIndicator({ label = 'AI analyzing…', size = 'md' }) {
    const sizes = {
        sm: { icon: 14, text: 'text-xs', gap: 'gap-1.5', padding: 'px-2.5 py-1.5' },
        md: { icon: 18, text: 'text-sm', gap: 'gap-2', padding: 'px-4 py-2.5' },
        lg: { icon: 24, text: 'text-base', gap: 'gap-3', padding: 'px-6 py-4' },
    }
    const { icon, text, gap, padding } = sizes[size]

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`inline-flex items-center ${gap} ${padding} rounded-2xl
                  bg-gradient-to-r from-ai-900/60 to-vault-900/60
                  border border-ai-500/20 backdrop-blur-sm`}
        >
            {/* Pulsing brain icon */}
            <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
                className="text-ai-400"
            >
                <Brain size={icon} />
            </motion.div>

            <span className={`${text} text-ai-300 font-medium`}>{label}</span>

            {/* Bouncing dots */}
            <div className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                    <motion.span
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15, ease: 'easeInOut' }}
                        className="w-1.5 h-1.5 rounded-full bg-ai-400"
                    />
                ))}
            </div>

            {/* Sparkle accent */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                className="text-vault-400 opacity-60"
            >
                <Sparkles size={icon * 0.7} />
            </motion.div>
        </motion.div>
    )
}
