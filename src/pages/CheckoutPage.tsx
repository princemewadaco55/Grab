import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Shield, Tag, X } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { type PaymentMethod, PAYMENT_METHODS, PAYMENT_STATUS } from '../config/razorpay.config';
import { createRazorpayOrder, initializeRazorpayCheckout, savePayment, updatePaymentStatus, linkPaymentToOrder } from '../services/paymentService';

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { cart, total } = useCart();
    const { toasts, addToast, removeToast } = useToast();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
    const [currentUser, setCurrentUser] = useState<any>(null);

    const [form, setForm] = useState({
        fullName: '',
        phone: '',
        address: '',
        city: '',
        pincode: '',
    });

    const [isSubscriber, setIsSubscriber] = useState(false);

    // Coupon State
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
    const [validatingCoupon, setValidatingCoupon] = useState(false);

    const tax = Math.round(total * 0.05);
    const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
    const grandTotal = Math.max(0, total + tax - discountAmount);

    useEffect(() => {
        getCurrentUser();
    }, []);

    const getCurrentUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setCurrentUser(user);
            // Pre-fill form if metadata exists
            setForm(prev => ({
                ...prev,
                fullName: user.user_metadata?.full_name || '',
                phone: user.phone || '',
            }));

            // Check Subscription
            const { data: profile } = await supabase
                .from('profiles')
                .select('subscription_valid_until')
                .eq('id', user.id)
                .single();

            if (profile?.subscription_valid_until) {
                if (new Date(profile.subscription_valid_until) > new Date()) {
                    setIsSubscriber(true);
                    addToast('Free Delivery applied with Grab Plus!', 'success');
                }
            }
        } else {
            addToast('Please login to continue', 'warning');
            navigate('/login');
        }
    };

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) {
            addToast('Please enter a coupon code', 'error');
            return;
        }

        setValidatingCoupon(true);
        try {
            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .eq('code', couponCode.trim().toUpperCase())
                .eq('is_active', true)
                .single();

            if (error || !data) {
                addToast('Invalid coupon code', 'error');
                setValidatingCoupon(false);
                return;
            }

            if (new Date(data.valid_until) < new Date()) {
                addToast('This coupon has expired', 'error');
                setValidatingCoupon(false);
                return;
            }

            if (total < data.min_order_value) {
                addToast(`Minimum order value of ₹${data.min_order_value} required`, 'error');
                setValidatingCoupon(false);
                return;
            }

            setAppliedCoupon({
                code: data.code,
                discount: data.discount_amount
            });
            addToast(`Coupon ${data.code} applied successfully!`, 'success');
            setCouponCode('');
        } catch (err) {
            addToast('Failed to apply coupon', 'error');
        } finally {
            setValidatingCoupon(false);
        }
    };

    const removeCoupon = () => {
        setAppliedCoupon(null);
        addToast('Coupon removed', 'info');
    };

    const handlePlaceOrder = async () => {
        if (!currentUser) return;
        setLoading(true);

        try {
            // 1. Create Order in Pending State
            const { data: order, error } = await supabase.from('orders').insert({
                user_id: currentUser.id,
                total_amount: grandTotal,
                status: 'pending',
                shipping_address: form,
            }).select().single();

            if (error) throw error;

            console.log('Order created:', order.id);

            // 2. Add Order Items
            const orderItems = cart.map(item => ({
                order_id: order.id,
                product_id: item.product.id,
                quantity: item.quantity,
                unit_price: item.product.price,
            }));

            const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
            if (itemsError) throw itemsError;

            // 3. Handle Payment
            if (paymentMethod === PAYMENT_METHODS.COD) {
                // For COD, direct success
                await savePayment({
                    order_id: order.id,
                    user_id: currentUser.id,
                    amount: grandTotal,
                    payment_method: PAYMENT_METHODS.COD,
                    payment_status: PAYMENT_STATUS.PENDING, // COD is pending until delivery
                });

                finishOrder(order.id, PAYMENT_METHODS.COD);
            } else {
                // For Online Payment (Razorpay)
                handleOnlinePayment(order.id, grandTotal);
            }

        } catch (error: any) {
            console.error('Order error:', error);
            addToast(`Order failed: ${error.message || 'Unknown error'}`, 'error');
            setLoading(false);
        }
    };

    const handleOnlinePayment = async (orderId: string, amount: number) => {
        try {
            // Create Razorpay Order
            const rzpOrder = await createRazorpayOrder(amount);

            // Save Initial Payment Record
            const payment = await savePayment({
                order_id: orderId,
                user_id: currentUser.id,
                amount: amount,
                payment_method: paymentMethod,
                payment_status: PAYMENT_STATUS.INITIATED,
                razorpay_order_id: rzpOrder.id,
            });

            if (!payment) throw new Error('Failed to initialize payment');

            // Open Checkout
            initializeRazorpayCheckout({
                amount: amount,
                orderId: rzpOrder.id,
                customerInfo: {
                    name: form.fullName,
                    email: currentUser.email,
                    contact: form.phone,
                },
                onSuccess: async (response) => {
                    console.log('Payment success callback:', response);

                    // Update Payment Status
                    await updatePaymentStatus(payment.id, PAYMENT_STATUS.SUCCESS, {
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                    });

                    // Link Payment to Order
                    await linkPaymentToOrder(orderId, payment.id);

                    finishOrder(orderId, paymentMethod, response.razorpay_payment_id);
                },
                onFailure: async (error: any) => {
                    console.error('Payment failure callback:', error);

                    // Update Payment Status
                    await updatePaymentStatus(payment.id, PAYMENT_STATUS.FAILED, {
                        failure_reason: error.description || error.message || 'Payment processing failed',
                        failure_code: error.code
                    });

                    // Store failure reason for failure page
                    sessionStorage.setItem('payment_failure_reason', error.description || 'Payment failed');
                    navigate('/payment-failed');
                }
            });

        } catch (error: any) {
            console.error('Online payment initialization error:', error);
            addToast(`Payment initialization failed: ${error.message}`, 'error');
            setLoading(false);
        }
        // Note: loading stays true until redirect or failure
    };

    const finishOrder = (orderId: string, method: string, transactionId: string = 'N/A') => {
        // Store details for success page
        sessionStorage.setItem('last_order_id', orderId);
        sessionStorage.setItem('last_order_amount', grandTotal.toString());
        sessionStorage.setItem('last_payment_method', method);
        sessionStorage.setItem('last_transaction_id', transactionId);

        // Clear cart and redirect
        // Note: clearCart is also called on success page as backup
        // clearCart(); 
        setLoading(false);
        navigate('/payment-success');
    };

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-500 mb-4">Your cart is empty</p>
                    <Link to="/" className="text-primary-600 font-semibold">Continue Shopping</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white shadow-soft sticky top-0 z-40">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/cart" className="p-2 hover:bg-slate-100 rounded-xl">
                            <ArrowLeft className="w-5 h-5 text-slate-600" />
                        </Link>
                        <div>
                            <h1 className="font-bold text-slate-900">Checkout</h1>
                            <p className="text-sm text-slate-500">Step {step} of 2</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary-600">
                        <Shield className="w-4 h-4" />
                        <span className="text-sm font-medium">Secure Checkout</span>
                    </div>
                </div>
            </header>

            <main className="py-8">
                <div className="max-w-5xl mx-auto px-4">
                    {/* Steps */}
                    <div className="flex items-center justify-center gap-4 mb-8">
                        {[1, 2].map((s) => (
                            <div key={s} className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${step >= s
                                    ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-teal'
                                    : 'bg-slate-200 text-slate-500'
                                    }`}>
                                    {step > s ? <Check className="w-5 h-5" /> : s}
                                </div>
                                <span className={`text-sm font-medium ${step >= s ? 'text-slate-900' : 'text-slate-400'}`}>
                                    {s === 1 ? 'Address' : 'Payment'}
                                </span>
                                {s < 2 && <div className="w-12 h-1 bg-slate-200 rounded-full mx-2" />}
                            </div>
                        ))}
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Form */}
                        <div className="lg:col-span-2">
                            {step === 1 ? (
                                <div className="bg-white rounded-2xl shadow-soft p-6">
                                    <h2 className="font-bold text-slate-900 text-lg mb-6">Delivery Address</h2>
                                    <div className="space-y-4">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                value={form.fullName}
                                                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                                className="input"
                                            />
                                            <input
                                                type="tel"
                                                placeholder="Phone Number"
                                                value={form.phone}
                                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <textarea
                                            placeholder="Full Address"
                                            rows={3}
                                            value={form.address}
                                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                                            className="input resize-none"
                                        />
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <input
                                                type="text"
                                                placeholder="City"
                                                value={form.city}
                                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                                className="input"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Pincode"
                                                value={form.pincode}
                                                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                                                className="input"
                                            />
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (!form.fullName || !form.phone || !form.address) {
                                                    addToast('Please fill in all address details', 'error');
                                                    return;
                                                }
                                                setStep(2);
                                            }}
                                            className="w-full btn btn-primary py-4 mt-4"
                                        >
                                            Continue to Payment
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-2xl shadow-soft p-6">
                                    <h2 className="font-bold text-slate-900 text-lg mb-6">Payment Method</h2>

                                    <PaymentMethodSelector
                                        selectedMethod={paymentMethod}
                                        onSelect={setPaymentMethod}
                                        totalAmount={grandTotal}
                                    />

                                    <div className="flex gap-4 mt-8">
                                        <button
                                            onClick={() => setStep(1)}
                                            className="btn btn-outline px-6 py-3"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handlePlaceOrder}
                                            disabled={loading}
                                            className="flex-1 btn btn-primary py-3"
                                        >
                                            {loading ? 'Processing...' : `Pay ₹${grandTotal.toLocaleString('en-IN')}`}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-24">
                                <h3 className="font-bold text-slate-900 mb-4">Order Summary</h3>
                                <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                                    {cart.map((item) => (
                                        <div key={item.product.id} className="flex justify-between text-sm">
                                            <span className="text-slate-600 line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                                            <span className="font-medium ml-2">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="border-t border-slate-100 pt-4 space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">Subtotal</span>
                                        <span>₹{total.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">Tax (5%)</span>
                                        <span>₹{tax.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">Shipping</span>
                                        {isSubscriber ? (
                                            <span className="text-green-600 font-medium">Free (Grab Plus)</span>
                                        ) : (
                                            <span className="text-primary-600 font-medium">{total > 500 ? 'Free' : '₹40'}</span>
                                        )}
                                    </div>
                                    {appliedCoupon && (
                                        <div className="flex justify-between text-sm text-green-600 font-medium">
                                            <span>Coupon ({appliedCoupon.code})</span>
                                            <span>-₹{appliedCoupon.discount.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Coupon Input */}
                                <div className="mt-6 pt-4 border-t border-slate-100">
                                    {appliedCoupon ? (
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-green-700">
                                                <Tag className="w-4 h-4" />
                                                <span className="text-sm font-semibold">{appliedCoupon.code} applied</span>
                                            </div>
                                            <button onClick={removeCoupon} className="text-green-700 hover:text-green-800">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <label className="text-xs font-medium text-slate-700">Have a coupon code?</label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="Enter code"
                                                    value={couponCode}
                                                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                    className="input py-2 text-sm uppercase"
                                                />
                                                <button
                                                    onClick={handleApplyCoupon}
                                                    disabled={validatingCoupon}
                                                    className="btn btn-secondary py-2 px-4 text-sm whitespace-nowrap"
                                                >
                                                    {validatingCoupon ? '...' : 'Apply'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-slate-100 pt-4 mt-4 flex justify-between">
                                    <span className="font-bold text-slate-900">Total</span>
                                    <span className="text-xl font-bold text-slate-900">₹{grandTotal.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
