import { Link, useNavigate } from 'react-router';
import { Clock, Package, ShoppingBag, Search, Filter, Download, User, Heart, LogOut } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function OrderHistoryPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const { toasts, addToast, removeToast } = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);

            const { data, error } = await supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (*)
                    )
                `)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (data) setOrders(data);
            setLoading(false);
        };
        fetchOrders();
    }, [navigate]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    const getStatusStyle = (status: string) => {
        switch (status.toLowerCase()) {
            case 'delivered': return 'bg-green-50 text-green-600';
            case 'shipped': return 'bg-blue-50 text-blue-600';
            case 'pending': return 'bg-amber-50 text-amber-600';
            case 'cancelled': return 'bg-red-50 text-red-600';
            default: return 'bg-gray-50 text-gray-600';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col">
            <Header cartItemCount={0} />

            <main className="flex-1 py-12 md:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid gap-12 lg:grid-cols-4">
                        {/* Sidebar (Consistent) */}
                        <aside className="lg:col-span-1 space-y-4">
                            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 overflow-hidden relative group">
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <div className="mb-4 h-24 w-24 rounded-full bg-mesh-vibrant flex items-center justify-center text-white shadow-xl relative transition-transform">
                                        <User size={40} />
                                    </div>
                                    <h2 className="text-xl font-black text-gray-900 mb-1">{user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User"}</h2>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-wrap">{user?.email}</p>
                                </div>
                                <div className="absolute top-0 right-0 h-32 w-32 bg-primary-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
                            </div>

                            <nav className="bg-white rounded-[32px] p-4 shadow-sm border border-gray-100 space-y-2">
                                <Link to="/dashboard" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <Package size={18} />
                                    Dashboard
                                </Link>
                                <Link to="/profile" className="flex items-center gap-3 px-6 py-4 rounded-2xl text-gray-400 font-bold text-xs uppercase tracking-widest hover:bg-gray-50 hover:text-gray-900 transition-all">
                                    <User size={18} />
                                    Profile Settings
                                </Link>
                                <Link to="/orders" className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-primary-50 text-primary-600 font-black text-xs uppercase tracking-widest transition-all">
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

                        {/* Order History Content */}
                        <div className="lg:col-span-3 space-y-8">
                            <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-8 py-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div>
                                        <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Order History</h3>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Track and manage your past purchases</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                            <input className="pl-12 pr-6 py-3 rounded-2xl bg-gray-50 border-transparent outline-none focus:bg-white focus:border-primary-100 transition-all text-sm font-bold" placeholder="Search orders..." />
                                        </div>
                                        <button className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:bg-gray-100 transition-colors">
                                            <Filter size={20} />
                                        </button>
                                    </div>
                                </div>

                                <div className="divide-y divide-gray-50">
                                    {orders.map((order) => (
                                        <div key={order.id} className="p-8 hover:bg-gray-50/50 transition-all group">
                                            <div className="flex flex-col md:flex-row justify-between gap-6">
                                                <div className="flex items-start gap-4">
                                                    <div className="h-16 w-16 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors">
                                                        <ShoppingBag size={24} />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <p className="font-black text-gray-900 text-lg uppercase">{order.id}</p>
                                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusStyle(order.status)}`}>
                                                                {order.status}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Placed on {new Date(order.created_at).toLocaleDateString()} • {order.order_items?.length || 0} Items</p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 pt-6 md:pt-0">
                                                    <div className="text-right">
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Amount</p>
                                                        <p className="text-xl font-black text-primary-600">₹{order.total.toFixed(2)}</p>
                                                    </div>
                                                    <div className="flex gap-3">
                                                        <button className="p-3 rounded-xl border border-gray-100 text-gray-400 hover:bg-white hover:shadow-md transition-all" title="Download Invoice">
                                                            <Download size={18} />
                                                        </button>
                                                        <button className="px-6 py-3 rounded-xl bg-gray-900 text-white font-black text-[10px] uppercase tracking-widest shadow-lg hover:scale-105 active:scale-95 transition-all">
                                                            View Details
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {orders.length === 0 && (
                                    <div className="p-20 text-center">
                                        <Package size={64} className="mx-auto text-gray-200 mb-6" />
                                        <h4 className="text-xl font-black text-gray-900 mb-2">No orders found</h4>
                                        <p className="text-gray-500 font-medium mb-8">You haven't placed any orders yet.</p>
                                        <Link to="/" className="btn-ripple inline-block bg-primary-600 text-white px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl">Start Shopping</Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
