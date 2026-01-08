import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { ArrowLeft, MapPin, Phone, Package, CreditCard, User, Truck } from 'lucide-react';
import DeliveryLayout from '../components/DeliveryLayout';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function DeliveryOrderDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState<any[]>([]);
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        if (id) fetchOrderDetails();
    }, [id]);

    const fetchOrderDetails = async () => {
        try {
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .select('*')
                .eq('id', id)
                .single();

            if (orderError) throw orderError;
            setOrder(orderData);

            const { data: itemsData, error: itemsError } = await supabase
                .from('order_items')
                .select('*, product:products(*)')
                .eq('order_id', id);

            if (itemsError) throw itemsError;
            setItems(itemsData || []);
        } catch (error) {
            console.error('Error fetching order:', error);
            addToast('Failed to load order details', 'error');
            navigate('/delivery/orders');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (newStatus: string) => {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', id);

        if (error) {
            addToast('Failed to update status', 'error');
        } else {
            addToast(`Order marked as ${newStatus}`, 'success');
            fetchOrderDetails();
        }
    };

    if (loading) {
        return (
            <DeliveryLayout>
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin h-8 w-8 border-4 border-[#fb641b] rounded-full border-t-transparent"></div>
                </div>
            </DeliveryLayout>
        );
    }

    if (!order) return null;

    return (
        <DeliveryLayout>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link to="/delivery/orders" className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                        <ArrowLeft className="w-6 h-6 text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Order Details</h1>
                        <p className="text-slate-500">#{order.id}</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Main Info */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Status Card */}
                        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/50">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <p className="text-sm text-slate-500 font-medium mb-1">Order Status</p>
                                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-bold capitalize ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                        order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                                            'bg-orange-100 text-orange-700'
                                        }`}>
                                        <Truck className="w-4 h-4" />
                                        {order.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500 font-medium mb-1">Payment Method</p>
                                    <div className="flex items-center gap-2 text-slate-900 font-bold capitalize">
                                        <CreditCard className="w-4 h-4 text-[#fb641b]" />
                                        {order.payment_method || 'Online'}
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                {order.status === 'processing' && (
                                    <button
                                        onClick={() => updateStatus('shipped')}
                                        className="flex-1 py-3 bg-[#fb641b] text-white rounded-xl font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all"
                                    >
                                        Mark Picked Up
                                    </button>
                                )}
                                {order.status === 'shipped' && (
                                    <button
                                        onClick={() => updateStatus('delivered')}
                                        className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all"
                                    >
                                        Mark Delivered
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Order Items */}
                        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/50">
                            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Package className="w-5 h-5 text-slate-400" />
                                Items ({items.length})
                            </h3>
                            <div className="divide-y divide-slate-100">
                                {items.map((item) => (
                                    <div key={item.id} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                                        <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                                            <img
                                                src={item.product?.image}
                                                alt={item.product?.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-slate-900 line-clamp-1">{item.product?.name}</p>
                                            <p className="text-slate-500 text-sm">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="font-bold text-slate-900">₹{(item.unit_price * item.quantity).toLocaleString('en-IN')}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-slate-500 font-medium">Total Amount</span>
                                <span className="text-xl font-bold text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Customer Info */}
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/50">
                            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-slate-400" />
                                Customer
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-slate-500 mb-1">Name</p>
                                    <p className="font-medium text-slate-900">{order.shipping_address?.fullName}</p>
                                </div>
                                {order.shipping_address?.phone && (
                                    <div>
                                        <p className="text-sm text-slate-500 mb-1">Phone</p>
                                        <a href={`tel:${order.shipping_address.phone}`} className="font-medium text-[#fb641b] hover:underline flex items-center gap-2">
                                            <Phone className="w-4 h-4" />
                                            {order.shipping_address.phone}
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-100/50">
                            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-slate-400" />
                                Delivery Address
                            </h3>
                            <p className="text-slate-600 leading-relaxed">
                                {order.shipping_address?.address}
                                <br />
                                {order.shipping_address?.city}, {order.shipping_address?.state}
                                <br />
                                <span className="font-bold text-slate-900">{order.shipping_address?.pincode}</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </DeliveryLayout>
    );
}
