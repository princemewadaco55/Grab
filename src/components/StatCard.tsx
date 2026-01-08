import type { LucideIcon } from 'lucide-react';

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
}

export default function StatCard({ title, value, icon: Icon, trend, color, loading }: StatCardProps) {
    return (
        <div className="bg-white rounded-3xl shadow-soft p-8 border border-slate-100/50 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-6">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
                    <Icon className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold text-slate-900 tracking-tight">
                            {loading ? (
                                <div className="h-9 w-24 bg-slate-100 animate-pulse rounded-lg" />
                            ) : (
                                value
                            )}
                        </h3>
                        {trend && !loading && (
                            <span className={`text-sm font-bold ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
