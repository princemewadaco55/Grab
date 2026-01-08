import DeliveryLayout from '../components/DeliveryLayout';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { MapPin, Phone, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

import type { Order } from '../types';

export default function DeliveryOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'active'>('active');
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadOrders();
    }, [filter]);

    const loadOrders = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            setLoading(false);
            return;
        }

        let query = supabase.from('orders')
            .select('*')
            .eq('delivery_partner_id', user.id); // Only active/assigned orders

        if (filter === 'active') {
            query = query.eq('status', 'shipped');
        } else if (filter === 'pending') {
            query = query.eq('status', 'processing'); // Ready for pickup
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) {
            addToast('Error loading orders', 'error');
            console.error(error);
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    const handleUpdateStatus = async (orderId: string, newStatus: string) => {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);

        if (error) {
            addToast('Error updating status', 'error');
        } else {
            addToast('Status updated successfully', 'success');
            loadOrders();
        }
    };

    return (
        <DeliveryLayout>
            <div className="space-y-8 p-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Orders</h1>
                    <p className="text-base text-gray-500">Manage your delivery orders</p>
                </div>

                {/* Filters */}
                <div className="flex gap-3">
                    <button
                        onClick={() => setFilter('active')}
                        className={`px-6 py-3 rounded font-semibold text-base transition-all ${filter === 'active'
                            ? 'bg-[#fb641b] text-white shadow-md'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        Active
                    </button>
                    <button
                        onClick={() => setFilter('pending')}
                        className={`px-6 py-3 rounded font-semibold text-base transition-all ${filter === 'pending'
                            ? 'bg-[#fb641b] text-white shadow-md'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        Pending Pickup
                    </button>
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-6 py-3 rounded font-semibold text-base transition-all ${filter === 'all'
                            ? 'bg-[#fb641b] text-white shadow-md'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        All
                    </button>
                </div>

                {/* Orders List */}
                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-10 w-10 border-3 border-[#fb641b] rounded-full border-t-transparent" />
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <Package size={48} className="mb-4 text-gray-300" />
                            <p className="text-lg font-semibold text-gray-900">No orders found</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {orders.map((order) => (
                                <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <p className="font-mono text-base text-[#fb641b] font-semibold mb-1">#{order.id.slice(0, 8)}</p>
                                            <p className="text-sm text-gray-500">{new Date(order.created_at || '').toLocaleString()}</p>
                                        </div>
                                        <span className={`px-4 py-2 rounded text-sm font-semibold ${order.status === 'shipped'
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'bg-orange-100 text-orange-700'
                                            }`}>
                                            {order.status === 'shipped' ? 'In Transit' : 'Pending Pickup'}
                                        </span>
                                    </div>

                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-start gap-3">
                                            <MapPin size={18} className="text-gray-400 mt-0.5" />
                                            <div className="text-base">
                                                <p className="font-semibold text-gray-900">{order.shipping_address?.fullName}</p>
                                                <p className="text-gray-600">{order.shipping_address?.address}</p>
                                                <p className="text-gray-600">
                                                    {order.shipping_address?.city}, {order.shipping_address?.state} - {order.shipping_address?.zipCode}
                                                </p>
                                            </div>
                                        </div>
                                        {order.shipping_address?.email && (
                                            <div className="flex items-center gap-3">
                                                <Phone size={18} className="text-gray-400" />
                                                <p className="text-base text-gray-600">{order.shipping_address.email}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-5 border-t border-gray-100">
                                        <div>
                                            <p className="text-xs text-gray-500 mb-1">Total Amount</p>
                                            <span className="text-xl font-bold text-gray-900">₹{order.total_amount}</span>
                                            <span className="ml-3 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded capitalize">
                                                {order.payment_method || 'Card'}
                                            </span>
                                        </div>
                                        <div className="flex gap-3">
                                            {order.status === 'processing' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(order.id, 'shipped')}
                                                    className="px-6 py-3 bg-[#fb641b] text-white rounded font-semibold text-base hover:shadow-lg transition-shadow"
                                                >
                                                    Mark Picked Up
                                                </button>
                                            )}
                                            {order.status === 'shipped' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                                    className="px-6 py-3 bg-green-600 text-white rounded font-semibold text-base hover:shadow-lg transition-shadow"
                                                >
                                                    Mark Delivered
                                                </button>
                                            )}
                                            <Link
                                                to={`/delivery/orders/${order.id}`}
                                                className="px-6 py-3 bg-gray-100 text-gray-700 rounded font-semibold text-base hover:bg-gray-200 transition-colors"
                                            >
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </DeliveryLayout>
    );
}
