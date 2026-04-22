import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

/**
 * AITagBadge — pill badge for AI-generated file tags.
 * Uses a soft gradient border and glow effect.
 */
export default function AITagBadge({ tag, index = 0 }) {
    // Cycle through a few accent colors for variety
    const colors = [
        'from-vault-500/30 to-ai-500/30 border-vault-500/30 text-vault-300',
        'from-ai-500/30 to-pink-500/30 border-ai-400/30 text-ai-300',
        'from-emerald-500/30 to-teal-500/30 border-emerald-500/30 text-emerald-300',
        'from-orange-500/30 to-amber-500/30 border-orange-500/30 text-orange-300',
        'from-pink-500/30 to-rose-500/30 border-pink-500/30 text-pink-300',
    ]
    const color = colors[index % colors.length]

    return (
        <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05, duration: 0.2 }}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
                  bg-gradient-to-r border ${color} backdrop-blur-sm`}
        >
            <Sparkles size={9} />
            {tag}
        </motion.span>
    )
}
