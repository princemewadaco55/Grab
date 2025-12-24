import AdminLayout from '../components/AdminLayout';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Search, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

import type { Order } from '../types';

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            addToast('Error loading orders', 'error');
            console.error(error);
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', id);

        if (error) {
            addToast('Error updating order status', 'error');
        } else {
            addToast('Order status updated', 'success');
            loadOrders();
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered':
                return 'bg-green-100 text-green-700';
            case 'shipped':
                return 'bg-blue-100 text-blue-700';
            case 'processing':
                return 'bg-yellow-100 text-yellow-700';
            case 'pending':
                return 'bg-orange-100 text-orange-700';
            case 'cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <AdminLayout>
            <div className="space-y-8 p-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Orders</h1>
                    <p className="text-base text-gray-500">Manage customer orders and shipments</p>
                </div>

                {/* Filters */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] p-6 border border-gray-100">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search by order ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 h-14 rounded border-2 border-gray-200 focus:border-[#2874f0] outline-none text-base"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-3 h-14 rounded border-2 border-gray-200 focus:border-[#2874f0] outline-none text-base min-w-[160px]"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* Orders Table */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-10 w-10 border-3 border-[#2874f0] rounded-full border-t-transparent" />
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <p className="text-lg font-semibold">No orders found</p>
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
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id} className="border-t border-gray-100 hover:bg-gray-50">
                                            <td className="py-4 px-6 font-mono text-base font-medium text-[#2874f0]">{order.id.slice(0, 8)}</td>
                                            <td className="py-4 px-6 text-base text-gray-600">
                                                {new Date(order.created_at || '').toLocaleDateString()}
                                            </td>
                                            <td className="py-4 px-6 text-base font-semibold text-gray-900">₹{order.total_amount.toLocaleString()}</td>
                                            <td className="py-4 px-6">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                                    className={`px-4 py-2 rounded text-sm font-semibold border-0 outline-none cursor-pointer ${getStatusColor(order.status)}`}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="shipped">Shipped</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td className="py-4 px-6">
                                                <Link
                                                    to={`/admin/orders/${order.id}`}
                                                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-blue-50 text-[#2874f0] font-semibold text-base hover:bg-blue-100 transition-colors"
                                                >
                                                    <Eye size={18} />
                                                    View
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
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </AdminLayout>
    );
}
