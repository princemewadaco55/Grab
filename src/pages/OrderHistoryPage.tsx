import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, Truck, ChevronRight, ArrowRight, XCircle, ShoppingBag } from 'lucide-react';
import { supabase } from '../supabase';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import AccountLayout from '../components/AccountLayout';
import ToastContainer from '../components/Toast';

interface Order {
    id: string;
    total_amount: number;
    status: string;
    created_at: string;
    items?: any[];
}

export default function OrderHistoryPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToast, toasts, removeToast } = useToast();

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (data) setOrders(data);
        setLoading(false);
    };

    const cancelOrder = async (orderId: string) => {
        if (!confirm('Are you sure you want to cancel this order?')) return;

        const { error } = await supabase
            .from('orders')
            .update({ status: 'cancelled' })
            .eq('id', orderId);

        if (error) {
            addToast('Failed to cancel order', 'error');
        } else {
            addToast('Order cancelled successfully', 'success');
            setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
        }
    };

    const statusConfig: Record<string, { icon: any; label: string; color: string; bg: string; border: string }> = {
        pending: { icon: Clock, label: 'Pending', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
        processing: { icon: Package, label: 'Processing', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        shipped: { icon: Truck, label: 'Shipped', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
        delivered: { icon: CheckCircle, label: 'Delivered', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
        cancelled: { icon: XCircle, label: 'Cancelled', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100' },
    };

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
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100">
                    <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
                    <p className="text-gray-500 text-sm mt-1">Track and manage your recent purchases</p>
                </div>

                <div className="p-8">
                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShoppingBag className="w-8 h-8 text-blue-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
                            <p className="text-gray-500 mb-8 max-w-sm mx-auto">Looks like you haven't placed any orders yet. Start shopping to find amazing deals!</p>
                            <Link to="/" className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-lg shadow-gray-900/10">
                                Start Shopping <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => {
                                const config = statusConfig[order.status] || statusConfig.pending;
                                const Icon = config.icon;
                                const date = new Date(order.created_at).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                });

                                return (
                                    <Link
                                        to={`/account/orders/${order.id}/track`}
                                        key={order.id}
                                        className="block bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 group relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <Icon className={`w-32 h-32 ${config.color}`} />
                                        </div>

                                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div className="flex items-start gap-4">
                                                <div className={`p-3 rounded-xl ${config.bg} ${config.color} border ${config.border}`}>
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-3 mb-1">
                                                        <span className="font-bold text-gray-900 text-lg">#{order.id.slice(0, 8).toUpperCase()}</span>
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${config.bg} ${config.color} border ${config.border}`}>
                                                            {config.label}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-gray-500 font-medium">
                                                        Ordered on {date}
                                                    </div>
                                                    <div className="text-xs text-gray-400 mt-1">
                                                        {order.items?.length || 0} items
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-8 pl-16 md:pl-0">
                                                <div className="text-right">
                                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-0.5">Total</p>
                                                    <p className="font-bold text-gray-900 text-xl">
                                                        ₹{order.total_amount.toLocaleString('en-IN')}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    {order.status === 'pending' && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                cancelOrder(order.id);
                                                            }}
                                                            className="px-4 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                                        <ChevronRight className="w-5 h-5" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AccountLayout>
    );
}
