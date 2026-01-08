import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Package, MapPin, Settings, LogOut, ChevronRight, User, ShoppingBag, Clock, HelpCircle } from 'lucide-react';
import { supabase } from '../supabase';
import Header from '../components/Header';
import Footer from '../components/Footer';
import VerificationBanner from '../components/VerificationBanner';
import { useCart } from '../hooks/useCart';

export default function DashboardPage() {
    const navigate = useNavigate();
    const { itemCount } = useCart();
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

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const quickActions = [
        { icon: Package, label: 'My Orders', path: '/orders', desc: 'Track and view orders', color: 'from-blue-500 to-blue-600' },
        { icon: Heart, label: 'Wishlist', path: '/wishlist', desc: 'Items you saved', color: 'from-pink-500 to-pink-600' },
        { icon: MapPin, label: 'Addresses', path: '/addresses', desc: 'Delivery addresses', color: 'from-green-500 to-green-600' },
        { icon: HelpCircle, label: 'Help', path: '/help', desc: 'Get support', color: 'from-purple-500 to-purple-600' },
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="spinner mx-auto" />
                    <p className="text-slate-500 mt-4">Loading your account...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-[120px] md:h-[140px]" />

            <main className="flex-1 py-6">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    {/* Welcome Card */}
                    <div className="bg-gradient-to-r from-primary-500 to-accent-400 rounded-2xl p-6 sm:p-8 mb-6 text-white shadow-lg">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                                <User className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <p className="text-white/80 text-sm">Welcome back,</p>
                                <h1 className="text-xl sm:text-2xl font-bold">
                                    {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
                                </h1>
                                <p className="text-white/70 text-sm mt-1">{user?.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Verification Banner */}
                    {user && !user.email_confirmed_at && (
                        <div className="mb-6">
                            <VerificationBanner userEmail={user.email} />
                        </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <Link to="/orders" className="bg-white rounded-2xl shadow-soft p-4 sm:p-5 card-hover border border-slate-100 text-center">
                            <ShoppingBag className="w-6 h-6 text-primary-500 mx-auto mb-2" />
                            <p className="text-2xl font-bold text-slate-900">{stats.orders}</p>
                            <p className="text-xs text-slate-500">Orders</p>
                        </Link>
                        <Link to="/wishlist" className="bg-white rounded-2xl shadow-soft p-4 sm:p-5 card-hover border border-slate-100 text-center">
                            <Heart className="w-6 h-6 text-pink-500 mx-auto mb-2" />
                            <p className="text-2xl font-bold text-slate-900">{stats.wishlist}</p>
                            <p className="text-xs text-slate-500">Wishlist</p>
                        </Link>
                        <Link to="/orders" className="bg-white rounded-2xl shadow-soft p-4 sm:p-5 card-hover border border-slate-100 text-center">
                            <Clock className="w-6 h-6 text-amber-500 mx-auto mb-2" />
                            <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
                            <p className="text-xs text-slate-500">In Progress</p>
                        </Link>
                    </div>

                    {/* Quick Actions */}
                    <div className="mb-6">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {quickActions.map((action) => (
                                <Link
                                    key={action.label}
                                    to={action.path}
                                    className="bg-white rounded-2xl shadow-soft p-4 card-hover border border-slate-100 group"
                                >
                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                        <action.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="font-semibold text-slate-800 text-sm">{action.label}</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    {recentOrders.length > 0 && (
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
                                <Link to="/orders" className="text-sm text-primary-600 font-medium hover:underline flex items-center gap-1">
                                    View All <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                            <div className="bg-white rounded-2xl shadow-soft overflow-hidden border border-slate-100">
                                {recentOrders.map((order, i) => (
                                    <div key={order.id} className={`p-4 flex items-center justify-between ${i !== 0 ? 'border-t border-slate-100' : ''}`}>
                                        <div>
                                            <p className="font-semibold text-slate-900">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                                            <p className="text-sm text-slate-500">₹{order.total_amount?.toLocaleString('en-IN')}</p>
                                        </div>
                                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                            order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                            {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Account Settings */}
                    <div className="bg-white rounded-2xl shadow-soft overflow-hidden border border-slate-100 mb-6">
                        <Link to="/profile" className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                                <Settings className="w-5 h-5 text-slate-600" />
                            </div>
                            <div className="flex-1">
                                <p className="font-semibold text-slate-800">Account Settings</p>
                                <p className="text-sm text-slate-500">Update profile, password</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                        </Link>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        className="w-full py-4 text-red-500 font-semibold hover:bg-red-50 rounded-2xl border-2 border-red-100 flex items-center justify-center gap-2 transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </main>

            <Footer />
        </div>
    );
}
