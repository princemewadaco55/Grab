import DeliveryLayout from '../components/DeliveryLayout';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Package, CheckCircle, Clock, DollarSign, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Order {
    id: string;
    created_at: string;
    total: number;
    status: string;
    shipping_address: any;
}

export default function DeliveryDashboard() {
    const [stats, setStats] = useState({
        active: 0,
        completed: 0,
        pending: 0,
        earnings: 0,
    });
    const [activeOrders, setActiveOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const { data: orders, error } = await supabase
                .from('orders')
                .select('*')
                .in('status', ['shipped', 'processing'])
                .order('created_at', { ascending: false });

            if (error) throw error;

            const activeCount = orders?.filter(o => o.status === 'shipped').length || 0;
            const pendingCount = orders?.filter(o => o.status === 'processing').length || 0;

            const { data: completedOrders } = await supabase
                .from('orders')
                .select('*')
                .eq('status', 'delivered');

            const completedCount = completedOrders?.length || 0;
            const totalEarnings = completedOrders?.reduce((sum, order) => sum + (order.total * 0.1), 0) || 0;

            setStats({
                active: activeCount,
                completed: completedCount,
                pending: pendingCount,
                earnings: totalEarnings,
            });

            setActiveOrders(orders?.filter(o => o.status === 'shipped').slice(0, 5) || []);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Active Deliveries',
            value: stats.active,
            icon: Package,
            theme: 'bg-blue-50 text-blue-600',
            iconBg: 'bg-blue-100',
        },
        {
            title: 'Pending Pickup',
            value: stats.pending,
            icon: Clock,
            theme: 'bg-orange-50 text-orange-600',
            iconBg: 'bg-orange-100',
        },
        {
            title: 'Completed Today',
            value: stats.completed,
            icon: CheckCircle,
            theme: 'bg-green-50 text-green-600',
            iconBg: 'bg-green-100',
        },
        {
            title: 'Total Earnings',
            value: `₹${stats.earnings.toFixed(0)}`,
            icon: DollarSign,
            theme: 'bg-purple-50 text-purple-600',
            iconBg: 'bg-purple-100',
        },
    ];

    if (loading) {
        return (
            <DeliveryLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin h-10 w-10 border-3 border-[#fb641b] rounded-full border-t-transparent" />
                </div>
            </DeliveryLayout>
        );
    }

    return (
        <DeliveryLayout>
            <div className="space-y-8 p-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Delivery Hub Overview</h1>
                    <p className="text-base text-gray-500">Manage your routes and check your performance.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((card) => (
                        <div key={card.title} className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${card.iconBg}`}>
                                    <card.icon size={24} className={card.theme.split(' ')[1]} />
                                </div>
                            </div>
                            <p className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-2">{card.title}</p>
                            <h3 className="text-3xl font-bold text-gray-900">{card.value}</h3>
                        </div>
                    ))}
                </div>

                {/* Active Orders */}
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">Active Deliveries</h2>
                        <Link to="/delivery/orders" className="text-[#fb641b] text-base font-semibold hover:underline">
                            View All →
                        </Link>
                    </div>

                    {activeOrders.length === 0 ? (
                        <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 p-16 flex flex-col items-center justify-center text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                <Package size={32} className="text-gray-300" />
                            </div>
                            <p className="text-lg font-semibold text-gray-900">No active deliveries</p>
                            <p className="text-base text-gray-500 mt-2">New assignments will appear here</p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {activeOrders.map((order) => (
                                <Link
                                    key={order.id}
                                    to={`/delivery/orders/${order.id}`}
                                    className="block bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 p-6 hover:shadow-md transition-shadow group"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                                        <div className="flex items-start gap-5">
                                            <div className="h-14 w-14 bg-orange-50 rounded flex items-center justify-center shrink-0">
                                                <Package className="text-[#fb641b]" size={28} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="text-base font-semibold text-[#fb641b]">#{order.id.slice(0, 8)}</span>
                                                    <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs uppercase font-bold rounded">In Transit</span>
                                                </div>
                                                <div className="flex items-start gap-2 text-base text-gray-900 font-medium">
                                                    <MapPin size={18} className="text-gray-400 mt-0.5 shrink-0" />
                                                    {order.shipping_address?.address || 'No address'}, {order.shipping_address?.city}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between md:justify-end gap-8 md:w-auto w-full border-t md:border-t-0 border-gray-100 pt-4 md:pt-0">
                                            <div className="text-right">
                                                <div className="text-sm text-gray-500 uppercase font-medium mb-1">Order Value</div>
                                                <div className="text-xl font-bold text-gray-900">₹{order.total}</div>
                                            </div>
                                            <button className="bg-[#fb641b] text-white px-6 py-3 text-base font-semibold uppercase rounded shadow-md hover:shadow-lg transition-shadow">
                                                Complete
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DeliveryLayout>
    );
}
