import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Package, MapPin, Clock, CreditCard, Bell, Crown, ChevronRight, ShoppingBag, User } from 'lucide-react';
import { supabase } from '../supabase';
import { useCart } from '../hooks/useCart';
import AccountLayout from '../components/AccountLayout';
import ToastContainer from '../components/Toast';
import { useToast } from '../hooks/useToast';

export default function DashboardPage() {
    const navigate = useNavigate();
    const { toasts, removeToast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState({ orders: 0, wishlist: 0, pending: 0 });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            navigate('/login');
            return;
        }
        setUser(user);

        const [ordersRes, wishlistRes] = await Promise.all([
            supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
            supabase.from('wishlist').select('id').eq('user_id', user.id),
        ]);

        const orders = ordersRes.data || [];
        setRecentOrders(orders);
        setStats({
            orders: orders.length,
            wishlist: wishlistRes.data?.length || 0,
            pending: orders.filter(o => o.status === 'pending' || o.status === 'processing').length,
        });
        setLoading(false);
    };

    const quickActions = [
        { icon: Package, label: 'My Orders', path: '/orders', desc: 'Track & Buy Again', color: 'bg-blue-500' },
        { icon: Heart, label: 'Wishlist', path: '/wishlist', desc: 'Saved Items', color: 'bg-rose-500' },
        { icon: MapPin, label: 'Addresses', path: '/addresses', desc: 'Manage Locations', color: 'bg-emerald-500' },
        { icon: CreditCard, label: 'Payments', path: '/saved-cards', desc: 'Cards & UPI', color: 'bg-violet-500' },
        { icon: Crown, label: 'Grab Plus', path: '/subscriptions', desc: 'Membership', color: 'bg-amber-500' },
        { icon: Bell, label: 'Alerts', path: '/notifications', desc: 'Offer Updates', color: 'bg-orange-500' },
    ];

    if (loading) {
        return (
            <AccountLayout>
                <div className="h-96 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-gray-900 border-t-transparent rounded-full animate-spin" />
                </div>
            </AccountLayout>
        );
    }

    return (
        <AccountLayout>
            <div className="space-y-8">
                {/* Hero / Welcome Section */}
                <div className="relative bg-gradient-to-r from-blue-900 to-slate-900 text-white rounded-3xl p-8 overflow-hidden shadow-lg">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                        <div className="text-center md:text-left flex-1">
                            <h1 className="text-3xl font-bold mb-2">
                                Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || "User"}!
                            </h1>
                            <p className="text-blue-100 mb-6 max-w-lg">
                                Track your orders, manage your account, and check out new offers just for you.
                            </p>
                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 flex items-center gap-2">
                                    <Crown size={16} className="text-amber-400" />
                                    <span className="text-sm font-medium">Free Member</span>
                                </div>
                                <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 flex items-center gap-2">
                                    <MapPin size={16} className="text-emerald-400" />
                                    <span className="text-sm font-medium">India</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Link to="/orders" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Package size={24} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Orders</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.orders}</div>
                    </Link>
                    <Link to="/wishlist" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Heart size={24} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Wishlist</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.wishlist}</div>
                    </Link>
                    <Link to="/orders" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Clock size={24} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Pending</span>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.pending}</div>
                    </Link>
                </div>

                {/* Quick Actions Grid */}
                <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        {quickActions.map((action) => (
                            <Link
                                key={action.label}
                                to={action.path}
                                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-100 transition-all group flex flex-col items-center text-center"
                            >
                                <div className={`w-14 h-14 rounded-2xl mb-4 flex items-center justify-center ${action.color} text-white shadow-lg group-hover:scale-110 transition-transform`}>
                                    <action.icon size={28} />
                                </div>
                                <h3 className="font-bold text-gray-900 text-lg">{action.label}</h3>
                                <p className="text-sm text-gray-500 mt-1">{action.desc}</p>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                        <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
                        <Link to="/orders" className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                            View All <ChevronRight size={16} />
                        </Link>
                    </div>
                    {recentOrders.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                            {recentOrders.map((order) => (
                                <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                                <Package size={24} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(order.created_at).toLocaleDateString(undefined, {
                                                        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                                            <span className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wide rounded-full ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                                order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                    'bg-blue-100 text-blue-700'
                                                }`}>
                                                {order.status}
                                            </span>
                                            <div className="text-right min-w-[100px]">
                                                <p className="font-bold text-gray-900 text-lg">₹{order.total_amount?.toLocaleString('en-IN')}</p>
                                                <p className="text-xs text-gray-400">{order.items?.length || 1} items</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-16 text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShoppingBag size={32} className="text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">No orders yet</h3>
                            <p className="text-gray-500 mt-2 mb-6">Looks like you haven't placed any orders yet.</p>
                            <Link to="/" className="inline-flex items-center justify-center px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors">
                                Start Shopping
                            </Link>
                        </div>
                    )}
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AccountLayout>
    );
}
