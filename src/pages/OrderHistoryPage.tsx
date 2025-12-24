import { Link, useNavigate } from 'react-router-dom';
import { Clock, Package, ShoppingBag, Search, Download } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function OrderHistoryPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { toasts, removeToast } = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);

            const { data } = await supabase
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

    const getStatusStyle = (status: string) => {
        switch (status.toLowerCase()) {
            case 'delivered': return 'bg-green-100 text-green-700';
            case 'shipped': return 'bg-blue-100 text-blue-700';
            case 'pending': return 'bg-yellow-100 text-yellow-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#f1f3f6]">
                <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#2874f0] border-t-transparent"></div>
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
                        <AccountSidebar user={user} />

                        <div className="flex-1">
                            {/* Header with Search */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded p-6 mb-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <Clock className="text-[#2874f0]" size={24} />
                                        <h1 className="text-xl font-semibold text-gray-900">Order History</h1>
                                    </div>
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        <input
                                            className="pl-12 pr-4 py-3 h-12 rounded border-2 border-gray-200 focus:border-[#2874f0] outline-none text-base w-full md:w-64"
                                            placeholder="Search orders..."
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Orders List */}
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded overflow-hidden">
                                {orders.length === 0 ? (
                                    <div className="p-16 text-center">
                                        <Package size={64} className="mx-auto text-gray-300 mb-6" />
                                        <h4 className="text-xl font-semibold text-gray-900 mb-3">No orders found</h4>
                                        <p className="text-gray-500 text-base mb-8">You haven't placed any orders yet.</p>
                                        <Link to="/" className="inline-block bg-[#2874f0] text-white px-10 py-4 rounded text-base font-semibold uppercase shadow-md hover:shadow-lg transition-shadow">
                                            Start Shopping
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {orders.map((order) => (
                                            <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                                    <div className="flex items-start gap-5">
                                                        <div className="h-16 w-16 bg-blue-50 rounded flex items-center justify-center text-[#2874f0]">
                                                            <ShoppingBag size={28} />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-4 mb-2">
                                                                <p className="font-semibold text-[#2874f0] text-base">#{order.id.slice(0, 8)}</p>
                                                                <span className={`px-4 py-1.5 rounded text-xs font-semibold uppercase ${getStatusStyle(order.status)}`}>
                                                                    {order.status}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-500">
                                                                Placed on {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {order.order_items?.length || 0} Items
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between md:justify-end gap-8 border-t md:border-t-0 border-gray-100 pt-4 md:pt-0">
                                                        <div className="text-right">
                                                            <p className="text-sm text-gray-500 mb-1">Total Amount</p>
                                                            <p className="text-xl font-bold text-gray-900">₹{(order.total_amount || order.total || 0).toLocaleString()}</p>
                                                        </div>
                                                        <div className="flex gap-3">
                                                            <button className="p-3 rounded border-2 border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors" title="Download Invoice">
                                                                <Download size={18} />
                                                            </button>
                                                            <Link
                                                                to={`/orders/${order.id}`}
                                                                className="px-6 py-3 rounded bg-[#2874f0] text-white font-semibold text-sm uppercase hover:shadow-lg transition-shadow"
                                                            >
                                                                View Details
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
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
