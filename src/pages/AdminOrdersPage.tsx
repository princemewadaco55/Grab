import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, Truck, XCircle, Search, Calendar, User, UserPlus } from 'lucide-react';
import { supabase } from '../supabase';
import AdminLayout from '../components/AdminLayout';
import { motion, AnimatePresence } from 'framer-motion';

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

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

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

    const statusConfig: Record<string, { icon: any; color: string; bg: string; border: string }> = {
        pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100/50', border: 'border-amber-200' },
        processing: { icon: Package, color: 'text-blue-600', bg: 'bg-blue-100/50', border: 'border-blue-200' },
        shipped: { icon: Truck, color: 'text-purple-600', bg: 'bg-purple-100/50', border: 'border-purple-200' },
        delivered: { icon: CheckCircle, color: 'text-teal-600', bg: 'bg-teal-100/50', border: 'border-teal-200' },
        cancelled: { icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-100/50', border: 'border-rose-200' },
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
            <motion.div
                className="space-y-8"
                variants={container}
                initial="hidden"
                animate="show"
            >
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Orders</h2>
                    <p className="text-slate-500 text-lg font-medium mt-1">Manage and track customer orders</p>
                </div>

                {/* Filters Bar */}
                <motion.div variants={item} className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 shadow-sm border border-white/40 space-y-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by Order ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all font-medium"
                            />
                        </div>
                        <div className="flex gap-2 items-center bg-white/50 border border-slate-200 rounded-xl px-4 py-2">
                            <Calendar className="w-5 h-5 text-slate-400" />
                            <input
                                type="date"
                                value={dateRange.start}
                                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                className="bg-transparent border-none outline-none text-sm font-medium text-slate-600 w-32"
                            />
                            <span className="text-slate-400">to</span>
                            <input
                                type="date"
                                value={dateRange.end}
                                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                className="bg-transparent border-none outline-none text-sm font-medium text-slate-600 w-32"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                        {filters.map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${filter === status
                                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
                                    : 'bg-white/50 text-slate-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-100'
                                    }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Orders Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <motion.div variants={item} className="text-center py-20">
                        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Package className="w-12 h-12 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">No orders found</h3>
                        <p className="text-slate-500 mt-2 mb-6">Try adjusting your filters or search</p>
                        <button
                            onClick={async () => {
                                const { seedOrders } = await import('../services/orderSeeder');
                                setLoading(true);
                                const result = await seedOrders();
                                if (result.success) {
                                    loadOrders();
                                    // Assuming useToast is available via hook, but here we can just reload
                                } else {
                                    alert('Failed to seed orders. Check console.');
                                    setLoading(false);
                                }
                            }}
                            className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                        >
                            Generate Test Orders
                        </button>
                    </motion.div>
                ) : (
                    <motion.div variants={container} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <AnimatePresence>
                            {filteredOrders.map((order) => {
                                const config = statusConfig[order.status] || statusConfig.pending;
                                const Icon = config.icon;
                                const date = new Date(order.created_at).toLocaleDateString('en-IN', {
                                    day: 'numeric', month: 'short', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit'
                                });

                                return (
                                    <motion.div
                                        key={order.id}
                                        variants={item}
                                        layout
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-slate-100 to-transparent rounded-bl-full -mr-16 -mt-16 opacity-50 pointer-events-none" />

                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold font-mono">
                                                            #{order.id.slice(0, 8).toUpperCase()}
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-400">{date}</span>
                                                    </div>
                                                    <div className="flex items-baseline gap-1">
                                                        <span className="text-sm font-bold text-slate-500">₹</span>
                                                        <span className="text-3xl font-black text-slate-900">{order.total_amount.toLocaleString('en-IN')}</span>
                                                    </div>
                                                </div>
                                                <div className={`flex items-center gap-2 px-3 py-1.5 ${config.bg} ${config.color} ${config.border} border rounded-xl`}>
                                                    <Icon className="w-4 h-4" />
                                                    <span className="text-xs font-bold capitalize tracking-wide">{order.status}</span>
                                                </div>
                                            </div>

                                            <div className="space-y-4 mb-6">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-1">
                                                        <User className="w-4 h-4 text-slate-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">{order.shipping_address?.fullName || 'Guest User'}</p>
                                                        <p className="text-xs text-slate-500 leading-relaxed max-w-[200px]">
                                                            {order.shipping_address?.street}, {order.shipping_address?.city}, {order.shipping_address?.zipCode}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-2 rounded-lg w-fit">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                                    Paid via {order.payment_method || 'Online'}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order Status</label>
                                                    <select
                                                        value={order.status}
                                                        onChange={(e) => updateStatus(order.id, e.target.value)}
                                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-primary-500 cursor-pointer hover:bg-slate-100 transition-colors"
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="processing">Processing</option>
                                                        <option value="shipped">Shipped</option>
                                                        <option value="delivered">Delivered</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Delivery Partner</label>
                                                    <div className="relative">
                                                        <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                        <select
                                                            value={order.delivery_partner_id || ''}
                                                            onChange={(e) => assignDriver(order.id, e.target.value)}
                                                            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-primary-500 cursor-pointer hover:bg-slate-100 transition-colors appearance-none"
                                                        >
                                                            <option value="">Assign Driver</option>
                                                            {deliveryPartners.map(p => (
                                                                <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </motion.div>
        </AdminLayout>
    );
}
