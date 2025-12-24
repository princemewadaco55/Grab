import { Link, useNavigate } from 'react-router-dom';
import { Package, Heart, Wallet } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        orderCount: 0,
        wishlistCount: 0,
        totalSpent: 0
    });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);

            // Fetch Orders
            const { data: orderData } = await supabase
                .from('orders')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            // Fetch Wishlist
            const { count: wishlistCount } = await supabase
                .from('wishlist')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id);

            if (orderData) {
                const total = orderData.reduce((acc, order) => acc + Number(order.total), 0);
                setStats({
                    orderCount: orderData.length,
                    wishlistCount: wishlistCount || 0,
                    totalSpent: total
                });
                setRecentOrders(orderData.slice(0, 3));
            }
            setLoading(false);
        };
        fetchDashboardData();
    }, [navigate]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />
            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-10">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Sidebar */}
                        <AccountSidebar user={user} />

                        {/* Dashboard Content */}
                        <div className="flex-1 space-y-6">

                            {/* Page Title */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded p-8">
                                <h1 className="text-2xl font-semibold text-gray-900 mb-2">Dashboard</h1>
                                <p className="text-base text-gray-500">Welcome back! Here's an overview of your account.</p>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white p-6 rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-[#2874f0]">
                                        <Package size={24} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">{stats.orderCount}</div>
                                        <div className="text-sm text-gray-500 font-medium uppercase">Total Orders</div>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                        <Heart size={24} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">{stats.wishlistCount}</div>
                                        <div className="text-sm text-gray-500 font-medium uppercase">Wishlist Items</div>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
                                        <Wallet size={24} />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900">₹{stats.totalSpent.toLocaleString()}</div>
                                        <div className="text-sm text-gray-500 font-medium uppercase">Total Spent</div>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Orders */}
                            <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)]">
                                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
                                    <Link to="/orders" className="text-[#2874f0] text-base font-semibold hover:underline">View All</Link>
                                </div>
                                <div className="divide-y divide-gray-100">
                                    {recentOrders.length > 0 ? (
                                        recentOrders.map((order) => (
                                            <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-16 w-16 bg-blue-50 rounded flex items-center justify-center text-[#2874f0]">
                                                        <Package size={24} />
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-semibold text-green-600 uppercase mb-1">{order.status}</div>
                                                        <div className="text-base text-gray-900">{order.items?.[0]?.name || "Product Name"} {order.items?.length > 1 && `+ ${order.items.length - 1} more`}</div>
                                                        <div className="text-sm text-gray-500 mt-1">Ordered on {new Date(order.created_at).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-semibold text-base text-gray-900">₹{Number(order.total).toLocaleString()}</div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-12 text-center text-gray-500 text-base">No recent orders found.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

