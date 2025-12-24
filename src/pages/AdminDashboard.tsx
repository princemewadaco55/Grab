import AdminLayout from '../components/AdminLayout';
import { Package, ShoppingCart as CartIcon, Users, DollarSign } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Link } from 'react-router-dom';

interface Stats {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalUsers: number;
}

interface RecentOrder {
    id: string;
    created_at: string;
    total: number;
    status: string;
    user_id: string;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats>({
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 0,
    });
    const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const { data: orders, error: ordersError } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (ordersError) throw ordersError;

            const { count: productsCount } = await supabase
                .from('products')
                .select('*', { count: 'exact', head: true });

            const usersCount = 0;

            const totalRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || order.total || 0), 0) || 0;

            setStats({
                totalRevenue,
                totalOrders: orders?.length || 0,
                totalProducts: productsCount || 0,
                totalUsers: usersCount,
            });

            setRecentOrders(orders?.slice(0, 5) || []);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Revenue',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            icon: DollarSign,
            theme: 'bg-green-50 text-green-600',
            iconBg: 'bg-green-100',
        },
        {
            title: 'Total Orders',
            value: stats.totalOrders,
            icon: CartIcon,
            theme: 'bg-blue-50 text-blue-600',
            iconBg: 'bg-blue-100',
        },
        {
            title: 'Total Products',
            value: stats.totalProducts,
            icon: Package,
            theme: 'bg-purple-50 text-purple-600',
            iconBg: 'bg-purple-100',
        },
        {
            title: 'Total Users',
            value: stats.totalUsers,
            icon: Users,
            theme: 'bg-orange-50 text-orange-600',
            iconBg: 'bg-orange-100',
        },
    ];

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin h-10 w-10 border-3 border-[#2874f0] rounded-full border-t-transparent" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="space-y-8 p-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Dashboard Overview</h1>
                    <p className="text-base text-gray-500">Welcome back to your store management panel.</p>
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

                {/* Recent Orders */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100">
                    <div className="flex items-center justify-between p-6 border-b border-gray-100">
                        <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
                        <Link to="/admin/orders" className="text-[#2874f0] text-base font-semibold hover:underline">
                            View All →
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <CartIcon size={40} className="text-gray-300 mb-4" />
                            <p className="text-base text-gray-500">No recent orders found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Order ID</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Date</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Total</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Status</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50">
                                            <td className="py-4 px-6 text-base font-medium text-[#2874f0]">
                                                #{order.id.slice(0, 8)}
                                            </td>
                                            <td className="py-4 px-6 text-base text-gray-600">
                                                {new Date(order.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="py-4 px-6 text-base font-semibold text-gray-900">
                                                ₹{order.total.toLocaleString()}
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`px-4 py-2 rounded text-sm font-semibold uppercase ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                                    order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                                                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                                'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <Link to={`/admin/orders/${order.id}`} className="text-[#2874f0] text-base font-semibold hover:underline">
                                                    Manage →
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
