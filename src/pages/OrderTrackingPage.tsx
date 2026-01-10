import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabase';
import { useToast } from '../hooks/useToast';
import { Package, Truck, CheckCircle, Clock, ArrowLeft, MapPin, ShoppingBag, Download } from 'lucide-react';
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-28 md:h-32" />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-32">
                {/* Back Link */}
                <Link to="/orders" className="inline-flex items-center gap-3 text-slate-500 hover:text-primary-600 mb-8 transition-colors font-medium text-base">
                    <ArrowLeft className="w-5 h-5" />
                    Back to Orders
                </Link>

                {/* Tracking Card */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10">
                    {/* Header */}
                    <div className="p-8 md:p-10 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Track Order</h1>
                                <p className="text-slate-500 text-sm mt-1">Order ID: #{order.id.slice(0, 8).toUpperCase()}</p>
                            </div>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                <button
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 hover:shadow transition-all text-slate-700 font-medium"
                                >
                                    <Download className="w-4 h-4" />
                                    Download Invoice
                                </button>
                                <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                    <span className="text-sm font-semibold text-slate-700">
                                        Expected: {new Date(new Date(order.created_at).setDate(new Date(order.created_at).getDate() + 5)).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Progress Stepper */}
                    <div className="p-8 md:p-12">
                        <div className="relative">
                            {/* Desktop Line */}
                            <div className="absolute top-10 left-0 w-full h-2 bg-slate-200 rounded-full hidden md:block">
                                <div
                                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-emerald-500/30"
                                    style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                                />
                            </div>

                            {/* Steps */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-6 relative">
                                {steps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isCompleted = index <= currentStepIndex;
                                    const isCurrent = index === currentStepIndex;

                                    return (
                                        <div key={step.status} className="relative flex md:flex-col items-center md:text-center gap-4 md:gap-0">
                                            {/* Line for Mobile - vertical */}
                                            {index !== steps.length - 1 && (
                                                <div className={`absolute left-8 top-16 bottom-[-2.5rem] w-1 md:hidden rounded-full ${index < currentStepIndex ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                                            )}

                                            {/* Icon Circle */}
                                            <div className={`
                                                w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center shrink-0 z-10 transition-all duration-500 border-[3px]
                                                ${isCompleted
                                                    ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/50 border-emerald-600'
                                                    : 'bg-slate-50 text-slate-400 border-slate-300 shadow'}
                                                ${isCurrent ? 'scale-110 ring-4 ring-emerald-200 border-emerald-600 animate-pulse' : ''}
                                            `}>
                                                <Icon className="w-7 h-7 md:w-9 md:h-9 font-bold" strokeWidth={2.5} />
                                            </div>

                                            {/* Text Content */}
                                            <div className="md:mt-6 flex-1">
                                                <h3 className={`font-black text-lg md:text-xl ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                                                    {step.label}
                                                </h3>
                                                <p className={`text-sm md:text-base font-semibold mt-1.5 md:max-w-[160px] md:mx-auto ${isCompleted ? 'text-slate-600' : 'text-slate-400'}`}>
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
                <div className="grid lg:grid-cols-5 gap-8">
                    {/* Order Items - Takes 3 columns */}
                    <div className="lg:col-span-3 space-y-6">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                            <ShoppingBag className="w-5 h-5 text-primary-500" />
                            Order Items
                        </h2>
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8">
                            {items.map((item) => (
                                <div key={item.id} className="flex gap-4 md:gap-6 py-6 first:pt-0 last:pb-0 border-b last:border-0 border-slate-100 items-start">
                                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-slate-50 p-3 flex-shrink-0">
                                        <img
                                            src={item.product?.image_url}
                                            alt={item.product?.name}
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-slate-900 text-base md:text-lg line-clamp-2">{item.product?.name}</h4>
                                        <p className="text-slate-500 mt-2 font-medium text-sm">Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}</p>
                                    </div>
                                    <div className="font-bold text-slate-900 text-lg md:text-xl whitespace-nowrap">
                                        ₹{(item.quantity * item.price).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            ))}
                            <div className="bg-slate-50 rounded-2xl p-6 mt-6 flex justify-between items-center">
                                <span className="text-base md:text-lg font-semibold text-slate-600">Total Amount</span>
                                <span className="text-xl md:text-2xl font-bold text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Delivery Address - Takes 2 columns */}
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-primary-500" />
                            Delivery Address
                        </h2>
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 h-fit">
                            <h3 className="font-bold text-slate-900 text-lg">{order.shipping_address?.fullName}</h3>
                            <div className="text-slate-500 text-base mt-4 space-y-2 leading-relaxed">
                                <p>{order.shipping_address?.address}</p>
                                <p>{order.shipping_address?.city}, {order.shipping_address?.state}</p>
                                <p className="font-medium">{order.shipping_address?.zipCode}</p>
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
