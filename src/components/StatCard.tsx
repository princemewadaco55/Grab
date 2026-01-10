import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color: string; // Tailwind gradient classes e.g. "from-blue-500 to-blue-600"
    loading?: boolean;
    delay?: number;
}

export default function StatCard({ title, value, icon: Icon, trend, color, loading, delay = 0 }: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay }}
            className="relative group overflow-hidden bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/40 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />

            <div className="relative flex items-center gap-5">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{title}</p>
                    <div className="flex items-end gap-2">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight truncate">
                            {loading ? (
                                <div className="h-8 w-24 bg-slate-200/50 animate-pulse rounded-lg" />
                            ) : (
                                value
                            )}
                        </h3>

                        {trend && !loading && (
                            <div className={`flex items-center text-xs font-bold mb-1.5 ${trend.isPositive ? 'text-emerald-500' : 'text-rose-500'
                                }`}>
                                <span className="bg-current/10 px-1.5 py-0.5 rounded-md">
                                    {trend.isPositive ? '+' : ''}{trend.value}%
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
