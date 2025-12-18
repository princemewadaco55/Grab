import { Link, useNavigate } from 'react-router';
import { User, Package, Heart, LogOut, ChevronRight, ShoppingBag, Clock, CreditCard } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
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

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-mesh">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 py-12 md:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid gap-12 lg:grid-cols-4">
                        {/* Sidebar */}
                        <aside className="lg:col-span-1 space-y-4">
                            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 overflow-hidden relative group">
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className="mb-4 h-24 w-24 rounded-full bg-mesh-vibrant flex items-center justify-center text-white shadow-xl relative group-hover:scale-105 transition-transform">
                                        <User size={40} />
                                    </div>
                                    <h2 className="text-xl font-black text-gray-900 mb-1">{user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User"}</h2>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{user?.email}</p>
                                </div>
                                <div className="absolute top-0 right-0 h-32 w-32 bg-primary-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            </div>

                            <nav className="bg-white rounded-[32px] p-4 shadow-sm border border-gray-100 space-y-2">
                                <Link to="/dashboard" className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-primary-50 text-primary-600 font-black text-xs uppercase tracking-widest transition-all">
                                    <Package size={18} />
                                    Dashboard
                                </Link>
                                <Link to="/profile" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <User size={18} />
                                    Profile Settings
                                </Link>
                                <Link to="/orders" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Clock size={18} />
                                    Order History
                                </Link>
                                <Link to="/wishlist" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Heart size={18} />
                                    My Wishlist
                                </Link>
                                <div className="pt-4 mt-4 border-t border-gray-50">
                                    <button onClick={handleLogout} className="flex w-full items-center gap-3 px-6 py-4 rounded-2xl text-red-400 font-bold text-xs uppercase tracking-widest hover:bg-red-50 transition-all text-left">
                                        <LogOut size={18} />
                                        Sign Out
                                    </button>
                                </div>
                            </nav>
                        </aside>

                        {/* Main Content */}
                        <div className="lg:col-span-3 space-y-8">
                            <div className="grid gap-6 md:grid-cols-3">
                                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 group hover:shadow-md transition-all">
                                    <div className="mb-4 h-12 w-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Package size={24} />
                                    </div>
                                    <p className="text-3xl font-black text-gray-900 mb-1">{stats.orderCount}</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Orders</p>
                                </div>
                                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 group hover:shadow-md transition-all">
                                    <div className="mb-4 h-12 w-12 rounded-2xl bg-pink-50 text-pink-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Heart size={24} />
                                    </div>
                                    <p className="text-3xl font-black text-gray-900 mb-1">{stats.wishlistCount}</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Saved Items</p>
                                </div>
                                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 group hover:shadow-md transition-all">
                                    <div className="mb-4 h-12 w-12 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <CreditCard size={24} />
                                    </div>
                                    <p className="text-3xl font-black text-gray-900 mb-1">₹{stats.totalSpent.toLocaleString()}</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Spent</p>
                                </div>
                            </div>

                            {/* Recent Orders */}
                            <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
                                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">Recent Orders</h3>
                                    <Link to="/orders" className="text-xs font-black text-primary-500 uppercase tracking-widest hover:underline">View All</Link>
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {recentOrders.map((order) => (
                                        <div key={order.id} className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50/50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="h-16 w-16 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
                                                    <ShoppingBag size={24} />
                                                </div>
                                                <div>
                                                    <p className="font-black text-gray-900 uppercase">#{order.id.slice(0, 8)}</p>
                                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">{new Date(order.created_at).toLocaleDateString()} • Order</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between md:justify-end gap-12">
                                                <div>
                                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 text-right">Status</p>
                                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === 'delivered' ? 'bg-green-50 text-green-600' :
                                                        order.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                                                            'bg-gray-50 text-gray-600'
                                                        }`}>{order.status}</span>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1 text-right">Total</p>
                                                    <p className="font-black text-primary-600">₹{Number(order.total).toFixed(2)}</p>
                                                </div>
                                                <ChevronRight className="text-gray-300 hidden md:block" size={24} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Promotional Banner */}
                            <div className="bg-mesh p-12 rounded-[40px] text-gray-900 border border-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
                                <div className="relative z-10 max-w-sm">
                                    <span className="inline-block px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-[10px] font-black uppercase tracking-widest mb-4">Summer Sale</span>
                                    <h4 className="text-3xl font-black mb-4 leading-tight">Get 20% off on your next tech purchase!</h4>
                                    <p className="text-gray-600 font-bold mb-8">Use code: <span className="text-primary-600">GRABTECH20</span></p>
                                    <Link to="/category/electronics" className="btn-ripple inline-block bg-primary-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg">Grab Now</Link>
                                </div>
                                <div className="relative z-10 h-48 w-48 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                                    <Package size={80} className="text-primary-500" />
                                </div>
                                <div className="absolute top-0 right-0 h-64 w-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
