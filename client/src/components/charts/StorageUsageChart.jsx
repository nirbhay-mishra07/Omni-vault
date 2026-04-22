import {
    RadialBarChart, RadialBar, ResponsiveContainer, Tooltip,
} from 'recharts'
import { useAuthStore } from '../../store/authStore'
import { motion } from 'framer-motion'
import { HardDrive } from 'lucide-react'

const COLORS = ['#0ea5e9', '#8b5cf6', '#22c55e']

// Mock per-provider breakdown
const PROVIDERS = [
    { name: 'AWS S3', key: 'aws', pct: 45, color: '#f97316' },
    { name: 'Google GCP', key: 'gcp', pct: 30, color: '#0ea5e9' },
    { name: 'Azure Blob', key: 'azure', pct: 25, color: '#8b5cf6' },
]

export default function StorageUsageChart() {
    const { user } = useAuthStore()
    if (!user) return null

    const usedPct = Math.round((user.storageUsed / user.storageTotal) * 100)
    const freePct = 100 - usedPct

    const chartData = [
        { name: 'Used', value: usedPct, fill: '#0ea5e9' },
        { name: 'Free', value: freePct, fill: '#1e2840' },
    ]

    return (
        <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
                <HardDrive size={16} className="text-vault-400" />
                <h3 className="text-sm font-semibold text-white">Storage Usage</h3>
            </div>

            {/* Donut chart */}
            <div className="relative h-36">
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                        innerRadius="65%"
                        outerRadius="90%"
                        data={chartData}
                        startAngle={90}
                        endAngle={-270}
                    >
                        <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#1e2840' }} />
                        <Tooltip
                            content={() => null}
                        />
                    </RadialBarChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold text-white">{usedPct}%</span>
                    <span className="text-xs text-slate-500">Used</span>
                </div>
            </div>

            {/* Usage numbers */}
            <div className="flex justify-between text-sm mt-2 mb-4">
                <span className="text-slate-400">
                    <span className="text-white font-semibold">{user.storageUsed} GB</span> used
                </span>
                <span className="text-slate-400">
                    <span className="text-white font-semibold">
                        {(user.storageTotal - user.storageUsed).toFixed(1)} GB
                    </span> free
                </span>
            </div>

            {/* Per-provider breakdown */}
            <div className="space-y-2">
                {PROVIDERS.map((p, i) => {
                    const gb = ((p.pct / 100) * user.storageUsed).toFixed(1)
                    return (
                        <div key={p.key} className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-400">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                                    {p.name}
                                </div>
                                <span className="text-slate-300">{gb} GB</span>
                            </div>
                            <div className="h-1 rounded-full bg-dark-600 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${p.pct}%` }}
                                    transition={{ duration: 1, delay: 0.3 + i * 0.15 }}
                                    className="h-full rounded-full"
                                    style={{ background: p.color }}
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
