import DeliveryLayout from '../components/DeliveryLayout';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Package } from 'lucide-react';

import type { Order } from '../types';

export default function DeliveryHistoryPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('status', 'delivered')
            .order('created_at', { ascending: false });

        if (!error) {
            setOrders(data || []);
        }
        setLoading(false);
    };

    const totalEarnings = orders.reduce((sum, order) => sum + (order.total_amount * 0.1), 0); // 10% commission

    return (
        <DeliveryLayout>
            <div className="space-y-8 p-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Delivery History</h1>
                        <p className="text-base text-gray-500">View your completed deliveries</p>
                    </div>
                    <div className="bg-green-50 px-6 py-4 rounded border border-green-200">
                        <p className="text-sm text-green-600 font-semibold mb-1">Total Earnings</p>
                        <p className="text-2xl font-bold text-green-700">₹{totalEarnings.toFixed(0)}</p>
                    </div>
                </div>

                <div className="bg-white rounded shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-10 w-10 border-3 border-[#fb641b] rounded-full border-t-transparent" />
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <Package size={48} className="mb-4 text-gray-300" />
                            <p className="text-lg font-semibold text-gray-900">No delivery history yet</p>
                            <p className="text-sm text-gray-500 mt-2">Completed deliveries will appear here</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Order ID</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Date</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Delivery Address</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Amount</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600 uppercase">Earnings</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order.id} className="border-t border-gray-100 hover:bg-gray-50">
                                            <td className="py-5 px-6 font-mono text-base text-[#fb641b] font-semibold">{order.id.slice(0, 8)}</td>
                                            <td className="py-5 px-6 text-base text-gray-600">{new Date(order.created_at || '').toLocaleDateString()}</td>
                                            <td className="py-5 px-6 text-base text-gray-600">
                                                {order.shipping_address?.city}, {order.shipping_address?.state}
                                            </td>
                                            <td className="py-5 px-6 font-semibold text-base text-gray-900">₹{order.total_amount}</td>
                                            <td className="py-5 px-6">
                                                <span className="px-4 py-2 bg-green-100 text-green-700 rounded text-sm font-semibold">
                                                    ₹{(order.total_amount * 0.1).toFixed(0)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}

                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </DeliveryLayout>
    );
}
