import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, ArrowRight } from 'lucide-react';
import { supabase } from '../supabase';
import DeliveryLayout from '../components/DeliveryLayout';

interface Stats {
    pending: number;
    inProgress: number;
    completed: number;
}

export default function DeliveryDashboard() {
    const [stats, setStats] = useState<Stats>({ pending: 0, inProgress: 0, completed: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            setLoading(false);
            return;
        }

        const { data } = await supabase
            .from('orders')
            .select('status')
            .eq('delivery_partner_id', user.id);

        if (data) {
            setStats({
                pending: data.filter(o => o.status === 'processing').length, // 'processing' means ready for pickup
                inProgress: data.filter(o => o.status === 'shipped').length,
                completed: data.filter(o => o.status === 'delivered').length,
            });
        }
        setLoading(false);
    };

    const statCards = [
        { title: 'Pending', value: stats.pending, icon: Clock, color: 'from-amber-500 to-orange-500' },
        { title: 'In Progress', value: stats.inProgress, icon: Package, color: 'from-blue-500 to-blue-600' },
        { title: 'Completed', value: stats.completed, icon: CheckCircle, color: 'from-green-500 to-emerald-600' },
    ];

    return (
        <DeliveryLayout>
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h2>
                    <p className="text-slate-500 mt-2 text-lg">Your delivery performance overview</p>
                </div>

                <div className="grid sm:grid-cols-3 gap-8">
                    {statCards.map((stat) => (
                        <div key={stat.title} className="bg-white rounded-3xl shadow-soft p-8 border border-slate-100/50">
                            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg mb-4`}>
                                <stat.icon className="w-8 h-8 text-white" />
                            </div>
                            <p className="text-3xl font-bold text-slate-900 tracking-tight">{loading ? '...' : stat.value}</p>
                            <p className="text-base text-slate-500 font-medium">{stat.title}</p>
                        </div>
                    ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-8">
                    <Link to="/delivery/orders" className="bg-white rounded-3xl shadow-soft p-8 card-hover group border border-slate-100/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
                                    <Package className="w-7 h-7 text-green-600" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Active Orders</h3>
                                <p className="text-slate-500 mt-1">View and manage current deliveries</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-green-500 transition-all">
                                <ArrowRight className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" />
                            </div>
                        </div>
                    </Link>
                    <Link to="/delivery/history" className="bg-white rounded-3xl shadow-soft p-8 card-hover group border border-slate-100/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors">
                                    <Clock className="w-7 h-7 text-primary-600" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">History</h3>
                                <p className="text-slate-500 mt-1">View past completed deliveries</p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-500 transition-all">
                                <ArrowRight className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" />
                            </div>
                        </div>
                    </Link>
                </div>

                <div className="bg-white rounded-3xl shadow-soft p-6 border border-slate-100/50">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div className="w-4 h-4 bg-green-500 rounded-full" />
                            <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-75" />
                        </div>
                        <span className="text-base font-semibold text-slate-700">You're online and ready to accept orders</span>
                    </div>
                </div>
            </div>
        </DeliveryLayout>
    );
}
