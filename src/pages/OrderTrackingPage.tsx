import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import { Package, Truck, CheckCircle, Clock, ArrowLeft, MapPin, ShoppingBag } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../hooks/useCart';
import ToastContainer from '../components/Toast';

export default function OrderTrackingPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { itemCount } = useCart();
    const { toasts, addToast, removeToast } = useToast();

    const [order, setOrder] = useState<any>(null);
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        loadOrderDetails();

        // Real-time subscription
        const channel = supabase
            .channel(`order-tracking-${id}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'orders',
                    filter: `id=eq.${id}`
                },
                (payload) => {
                    console.log('Real-time update received:', payload);
                    setOrder((prev: any) => ({ ...prev, ...payload.new }));
                    addToast(`Order status updated to ${payload.new.status}!`, 'info');
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [id]);

    const loadOrderDetails = async () => {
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
            console.error('Error loading order:', error);
            addToast('Failed to load tracking info', 'error');
            navigate('/orders');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { status: 'pending', label: 'Order Placed', icon: Clock, desc: 'We have received your order.' },
        { status: 'processing', label: 'Processing', icon: Package, desc: 'We are preparing your package.' },
        { status: 'shipped', label: 'Shipped', icon: Truck, desc: 'Your order is on the way.' },
        { status: 'delivered', label: 'Delivered', icon: CheckCircle, desc: 'Package delivered successfully.' }
    ];

    const getCurrentStepIndex = () => {
        if (!order) return 0;
        const status = order.status;
        const index = steps.findIndex(s => s.status === status);
        return index === -1 ? 0 : index;
    };

    const currentStepIndex = getCurrentStepIndex();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="spinner w-10 h-10 border-4" />
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-28 md:h-32" />

            <main className="flex-1 max-w-6xl mx-auto w-full px-6 md:px-8 pb-32">
                {/* Back Link */}
                <Link to="/orders" className="inline-flex items-center gap-3 text-slate-500 hover:text-primary-600 mb-12 lg:mb-16 transition-colors font-medium text-lg">
                    <ArrowLeft className="w-5 h-5" />
                    Back to Orders
                </Link>

                {/* Tracking Card */}
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden mb-12 lg:mb-16">
                    {/* Header */}
                    <div className="p-10 md:p-14 lg:p-16 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">Track Order</h1>
                                <p className="text-slate-500 text-sm mt-1">Order ID: #{order.id.slice(0, 8).toUpperCase()}</p>
                            </div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-sm font-semibold text-slate-700">
                                    Expected Delivery: {new Date(new Date(order.created_at).setDate(new Date(order.created_at).getDate() + 5)).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Progress Stepper */}
                    <div className="p-10 md:p-14 lg:p-20">
                        <div className="relative">
                            {/* Connecting Line */}
                            <div className="absolute top-5 left-0 w-full h-1 bg-slate-100 rounded-full hidden md:block">
                                <div
                                    className="h-full bg-primary-500 rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                                />
                            </div>

                            {/* Steps */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8 relative">
                                {steps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isCompleted = index <= currentStepIndex;
                                    const isCurrent = index === currentStepIndex;

                                    return (
                                        <div key={step.status} className="relative flex md:flex-col items-center md:text-center gap-4 md:gap-0">
                                            {/* Line for Mobile - vertical */}
                                            {index !== steps.length - 1 && (
                                                <div className={`absolute left-5 top-10 bottom-[-2rem] w-1 md:hidden ${index < currentStepIndex ? 'bg-primary-500' : 'bg-slate-100'}`} />
                                            )}

                                            {/* Icon Circle */}
                                            <div className={`
                                                w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center shrink-0 z-10 transition-all duration-500
                                                ${isCompleted ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' : 'bg-slate-100 text-slate-400'}
                                                ${isCurrent ? 'scale-110 ring-4 ring-primary-50' : ''}
                                            `}>
                                                <Icon className="w-5 h-5 md:w-6 md:h-6" />
                                            </div>

                                            {/* Text Content */}
                                            <div className="md:mt-4">
                                                <h3 className={`font-bold text-sm md:text-base ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                                                    {step.label}
                                                </h3>
                                                <p className="text-xs md:text-sm text-slate-500 mt-0.5 md:max-w-[120px] md:mx-auto">
                                                    {isCompleted ? step.desc : 'Pending...'}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items & details */}
                {/* Items & details */}
                <div className="grid md:grid-cols-3 gap-12 lg:gap-20">
                    {/* Order Items */}
                    <div className="md:col-span-2 space-y-8">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                            <ShoppingBag className="w-5 h-5 text-primary-500" />
                            Items in this shipment
                        </h2>
                        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8 md:p-12">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-6 md:gap-8 py-8 first:pt-0 last:pb-0 border-b last:border-0 border-slate-50 items-start">
                                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-slate-50 p-4 flex-shrink-0">
                                        <img
                                            src={item.product?.image_url}
                                            alt={item.product?.name}
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-slate-900 text-base md:text-lg line-clamp-2 leading-relaxed">{item.product?.name}</h4>
                                        <p className="text-slate-500 mt-2 font-medium">Qty: {item.quantity} x ₹{item.price}</p>
                                    </div>
                                    <div className="font-bold text-slate-900 text-lg md:text-xl whitespace-nowrap">
                                        ₹{(item.quantity * item.price).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            ))}
                            <div className="bg-slate-50 rounded-2xl p-8 mt-10 flex justify-between items-center">
                                <span className="text-lg font-semibold text-slate-600">Total Amount Paid</span>
                                <span className="text-2xl font-bold text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="space-y-8">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-primary-500" />
                            Delivery Address
                        </h2>
                        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8 md:p-12 h-fit">
                            <h3 className="font-bold text-slate-900 text-lg">{order.shipping_address?.fullName}</h3>
                            <div className="text-slate-500 text-base mt-6 space-y-4 leading-loose">
                                <p>{order.shipping_address?.address}</p>
                                <p>{order.shipping_address?.city}, {order.shipping_address?.state}</p>
                                <p>{order.shipping_address?.zipCode}</p>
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
