import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import { supabase } from '../supabase';
import AdminLayout from '../components/AdminLayout';

interface Order {
    id: string;
    total_amount: number;
    status: string;
    created_at: string;
    shipping_address: {
        fullName?: string;
        zipCode: string;
        city?: string;
        street?: string;
        state?: string;
    };
    payment_method?: string;
    delivery_partner_id?: string;
}

interface Profile {
    id: string;
    full_name: string;
    email: string;
    role: string;
}

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [deliveryPartners, setDeliveryPartners] = useState<Profile[]>([]);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
        if (data) setOrders(data);

        // Fetch Delivery Partners
        const { data: partners } = await supabase
            .from('profiles')
            .select('*')
            .eq('role', 'delivery');
        setDeliveryPartners(partners || []);

        setLoading(false);
    };

    const updateStatus = async (orderId: string, newStatus: string) => {
        await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    };

    const assignDriver = async (orderId: string, driverId: string) => {
        await supabase.from('orders').update({ delivery_partner_id: driverId }).eq('id', orderId);
        setOrders(orders.map(o => o.id === orderId ? { ...o, delivery_partner_id: driverId } : o));
    };

    const statusConfig: Record<string, { icon: any; color: string; bg: string }> = {
        pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
        processing: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
        shipped: { icon: Truck, color: 'text-purple-600', bg: 'bg-purple-50' },
        delivered: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
        cancelled: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
    };

    const filters = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    const filteredOrders = orders.filter(o => {
        const matchesStatus = filter === 'all' || o.status === filter;
        const matchesSearch = o.id.toLowerCase().includes(searchQuery.toLowerCase());

        let matchesDate = true;
        if (dateRange.start) {
            matchesDate = matchesDate && new Date(o.created_at) >= new Date(dateRange.start);
        }
        if (dateRange.end) {
            // Add one day to include the end date fully
            const endDate = new Date(dateRange.end);
            endDate.setDate(endDate.getDate() + 1);
            matchesDate = matchesDate && new Date(o.created_at) < endDate;
        }

        return matchesStatus && matchesSearch && matchesDate;
    });

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Orders</h2>
                    <p className="text-slate-500 text-lg mt-1">{orders.length} total orders</p>
                </div>

                {/* Filters */}
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="Search by Order ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="date"
                                value={dateRange.start}
                                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                className="px-4 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary-500"
                            />
                            <span className="self-center text-gray-500">to</span>
                            <input
                                type="date"
                                value={dateRange.end}
                                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                className="px-4 py-2 rounded-xl border border-gray-200 outline-none focus:border-primary-500"
                            />
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {filters.map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${filter === status
                                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-teal'
                                : 'bg-white shadow-soft text-slate-600 hover:bg-slate-50'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Orders */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="spinner" />
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
                        <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500">No orders found</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredOrders.map((order) => {
                            const config = statusConfig[order.status] || statusConfig.pending;
                            const Icon = config.icon;
                            const date = new Date(order.created_at).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric'
                            });

                            return (
                                <div key={order.id} className="bg-white rounded-3xl shadow-soft p-6 sm:p-8 border border-slate-100/50">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <p className="text-sm font-medium text-slate-500">#{order.id.slice(0, 8).toUpperCase()}</p>
                                                <span className="text-xs text-slate-400">{date}</span>
                                            </div>
                                            <p className="text-xl font-bold text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</p>
                                            <p className="text-sm text-slate-500 mt-1">
                                                {order.shipping_address?.fullName} • {order.shipping_address?.city}
                                            </p>
                                            <div className="mt-2 text-xs font-semibold text-slate-500 bg-slate-500/10 px-2 py-1 rounded w-fit capitalize">
                                                Paid via {order.payment_method || 'Online'}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className={`flex items-center gap-2 px-3 py-1.5 ${config.bg} ${config.color} rounded-lg`}>
                                                <Icon className="w-4 h-4" />
                                                <span className="text-sm font-semibold capitalize">{order.status}</span>
                                            </div>
                                            <select
                                                value={order.status}
                                                onChange={(e) => updateStatus(order.id, e.target.value)}
                                                className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary-400"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="processing">Processing</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Driver Assignment UI */}
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t border-slate-100 pt-3 mt-3 w-full">
                                        <div className="flex-1 w-full">
                                            <p className="text-xs font-semibold text-slate-500 mb-1">Assign Driver</p>
                                            <select
                                                value={order.delivery_partner_id || ''}
                                                onChange={(e) => assignDriver(order.id, e.target.value)}
                                                className="w-full sm:w-auto px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-primary-400"
                                            >
                                                <option value="">Unassigned</option>
                                                {deliveryPartners.map(p => (
                                                    <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
