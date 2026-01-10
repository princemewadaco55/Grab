import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Shield, Tag, X, CreditCard, Truck, Package, Home, Briefcase, Plus } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { type PaymentMethod, PAYMENT_METHODS, PAYMENT_STATUS } from '../config/razorpay.config';
import { createRazorpayOrder, initializeRazorpayCheckout, savePayment, updatePaymentStatus, linkPaymentToOrder } from '../services/paymentService';

interface Address {
    id: string;
    name: string;
    mobile: string;
    pincode: string;
    locality: string;
    address: string;
    city: string;
    state: string;
    type: 'HOME' | 'WORK';
}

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

    // Mock Saved Addresses (simulating DB fetch)
    const savedAddresses: Address[] = [
        {
            id: '1',
            name: 'Prince Mewada',
            mobile: '9876543210',
            pincode: '380001',
            locality: 'Navrangpura',
            address: '123, Galaxy Apartments, Near Law Garden',
            city: 'Ahmedabad',
            state: 'Gujarat',
            type: 'HOME'
        },
        {
            id: '2',
            name: 'Office',
            mobile: '9876543210',
            pincode: '380015',
            locality: 'Satellite',
            address: '404, Tech Park, SG Highway',
            city: 'Ahmedabad',
            state: 'Gujarat',
            type: 'WORK'
        }
    ];

    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

    const handleSelectAddress = (addr: Address) => {
        setSelectedAddressId(addr.id);
        setForm({
            fullName: addr.name,
            phone: addr.mobile,
            address: `${addr.address}, ${addr.locality}`,
            city: addr.city,
            pincode: addr.pincode
        });
    };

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
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
                <div className="text-center p-8 bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
                        <Package className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
                    <p className="text-gray-500 mb-8 max-w-sm mx-auto">Looks like you haven't added anything to your cart yet. Discover our premium products.</p>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-xl font-semibold hover:bg-black transition-all shadow-lg hover:shadow-xl active:scale-95"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Ambient Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-indigo-400/10 rounded-full blur-[100px]" />
            </div>

            {/* Header */}
            <header className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/50 shadow-sm">
                <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/cart" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="w-6 h-6 text-gray-600" />
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
                            <p className="text-sm text-gray-500 flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${step === 1 ? 'bg-blue-600' : 'bg-green-500'}`} />
                                {step === 1 ? 'Shipping Details' : 'Payment'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-semibold border border-green-100">
                        <Shield className="w-4 h-4" />
                        Secure Checkout
                    </div>
                </div>
            </header>

            <main className="relative z-10 pt-28 pb-16 px-4">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">

                    {/* Left Column: Forms */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Steps Indicator */}
                        <div className="flex items-center gap-4 mb-8">
                            <div className={`flex-1 h-2 rounded-full transition-all duration-500 ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                            <div className={`flex-1 h-2 rounded-full transition-all duration-500 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                        </div>

                        {step === 1 ? (
                            <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Delivery Address</h2>

                                {/* Saved Addresses */}
                                <div className="mb-8">
                                    <p className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Saved Addresses</p>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {savedAddresses.map((addr) => (
                                            <button
                                                key={addr.id}
                                                onClick={() => handleSelectAddress(addr)}
                                                className={`relative text-left p-4 rounded-2xl border transition-all duration-300 group ${selectedAddressId === addr.id
                                                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500 shadow-md'
                                                    : 'bg-white/40 border-gray-200 hover:border-blue-300 hover:bg-white/60'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className={`flex items-center gap-2 px-2 py-1 rounded-lg text-xs font-bold ${addr.type === 'HOME' ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-orange-700'
                                                        }`}>
                                                        {addr.type === 'HOME' ? <Home className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                                                        {addr.type}
                                                    </div>
                                                    {selectedAddressId === addr.id && (
                                                        <div className="bg-blue-500 text-white p-1 rounded-full">
                                                            <Check className="w-3 h-3" />
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="font-bold text-gray-900">{addr.name}</p>
                                                <p className="text-sm text-gray-600 truncate">{addr.mobile}</p>
                                                <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                                                    {addr.address}, {addr.locality}, {addr.city} - {addr.pincode}
                                                </p>
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => {
                                                setSelectedAddressId(null);
                                                setForm({ ...form, fullName: '', phone: '', address: '', city: '', pincode: '' });
                                            }}
                                            className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/50 transition-all gap-2"
                                        >
                                            <Plus className="w-6 h-6" />
                                            <span className="text-sm font-semibold">Add New Address</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
                                        <Truck className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">Address Details</h3>
                                        <p className="text-gray-500 text-sm">Or enter a new address manually</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 ml-1">Full Name</label>
                                            <input
                                                type="text"
                                                placeholder="John Doe"
                                                value={form.fullName}
                                                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                                className="w-full px-5 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 ml-1">Phone Number</label>
                                            <input
                                                type="tel"
                                                placeholder="+91 98765 43210"
                                                value={form.phone}
                                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                className="w-full px-5 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-700 ml-1">Address</label>
                                        <textarea
                                            placeholder="House No, Street, Landmark"
                                            rows={3}
                                            value={form.address}
                                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                                            className="w-full px-5 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium resize-none"
                                        />
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 ml-1">City</label>
                                            <input
                                                type="text"
                                                placeholder="Mumbai"
                                                value={form.city}
                                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                                className="w-full px-5 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-semibold text-gray-700 ml-1">Pincode</label>
                                            <input
                                                type="text"
                                                placeholder="400001"
                                                value={form.pincode}
                                                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                                                className="w-full px-5 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            if (!form.fullName || !form.phone || !form.address) {
                                                addToast('Please fill in all address details', 'error');
                                                return;
                                            }
                                            setStep(2);
                                        }}
                                        className="w-full mt-8 bg-gray-900 hover:bg-black text-white py-4 rounded-2xl font-bold shadow-lg shadow-gray-900/20 hover:shadow-xl hover:scale-[1.01] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
                                    >
                                        Continue to Payment
                                        <ArrowLeft className="w-5 h-5 rotate-180" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/50 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 shadow-inner">
                                        <CreditCard className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900">Payment Method</h2>
                                        <p className="text-gray-500">Select how you want to pay</p>
                                    </div>
                                </div>

                                <PaymentMethodSelector
                                    selectedMethod={paymentMethod}
                                    onSelect={setPaymentMethod}
                                    totalAmount={grandTotal}
                                />

                                <div className="flex gap-4 mt-8">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="px-8 py-4 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-95"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handlePlaceOrder}
                                        disabled={loading}
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-600/30 hover:shadow-xl hover:scale-[1.01] active:scale-95 transition-all duration-300 disabled:opacity-70 disabled:pointer-events-none flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                Pay ₹{grandTotal.toLocaleString('en-IN')}
                                                <Shield className="w-5 h-5 opacity-80" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Summary */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-28 space-y-6">
                            <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
                                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center justify-between">
                                    Order Summary
                                    <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">{cart.length} items</span>
                                </h3>

                                <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {cart.map((item) => (
                                        <div key={item.product.id} className="flex gap-4 group">
                                            <div className="w-16 h-16 bg-white rounded-xl shadow-sm border border-gray-100 p-1 flex-shrink-0">
                                                <img src={item.product.image || ''} alt="" className="w-full h-full object-contain mix-blend-multiply" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">{item.product.name}</h4>
                                                <div className="flex items-center justify-between mt-1">
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                    <p className="font-semibold text-gray-900">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-3 pt-6 border-t border-gray-200/60 dashed">
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Subtotal</span>
                                        <span className="font-medium">₹{total.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-600">
                                        <span>Tax (5%)</span>
                                        <span className="font-medium">₹{tax.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between text-sm items-center">
                                        <span className="text-gray-600">Shipping</span>
                                        {isSubscriber ? (
                                            <span className="bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
                                                GRAB PLUS
                                            </span>
                                        ) : total > 500 ? (
                                            <span className="text-green-600 font-medium">Free</span>
                                        ) : (
                                            <span className="font-medium">₹40</span>
                                        )}
                                    </div>
                                    {appliedCoupon && (
                                        <div className="flex justify-between text-sm text-green-600 font-bold bg-green-50 p-2 rounded-lg">
                                            <span>Discount ({appliedCoupon.code})</span>
                                            <span>-₹{appliedCoupon.discount.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-6 mt-6 border-t-2 border-dashed border-gray-200">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <p className="text-sm text-gray-500">Total Amount</p>
                                            <p className="text-3xl font-black text-gray-900 tracking-tight">₹{grandTotal.toLocaleString('en-IN')}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Coupon Section */}
                                <div className="mt-6 pt-6 border-t border-gray-200/60">
                                    {appliedCoupon ? (
                                        <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center justify-between group">
                                            <div className="flex items-center gap-3 text-green-700">
                                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                                    <Tag className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs text-green-600 font-semibold uppercase tracking-wide">Applied</p>
                                                    <p className="font-bold">{appliedCoupon.code}</p>
                                                </div>
                                            </div>
                                            <button onClick={removeCoupon} className="p-2 hover:bg-green-100 rounded-lg transition-colors text-green-700">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="Have a coupon code?"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                className="w-full pl-4 pr-24 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400 font-medium text-sm"
                                            />
                                            <button
                                                onClick={handleApplyCoupon}
                                                disabled={validatingCoupon || !couponCode}
                                                className="absolute right-1 top-1 bottom-1 px-4 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black disabled:opacity-50 disabled:hover:bg-gray-900 transition-colors"
                                            >
                                                {validatingCoupon ? '...' : 'APPLY'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Trust Badges */}
                            <div className="grid grid-cols-3 gap-2">
                                <div className="bg-white/50 rounded-xl p-3 text-center border border-white/50">
                                    <Shield className="w-5 h-5 mx-auto text-blue-600 mb-1" />
                                    <p className="text-[10px] font-bold text-gray-600">Secure</p>
                                </div>
                                <div className="bg-white/50 rounded-xl p-3 text-center border border-white/50">
                                    <Truck className="w-5 h-5 mx-auto text-blue-600 mb-1" />
                                    <p className="text-[10px] font-bold text-gray-600">Fast</p>
                                </div>
                                <div className="bg-white/50 rounded-xl p-3 text-center border border-white/50">
                                    <CreditCard className="w-5 h-5 mx-auto text-blue-600 mb-1" />
                                    <p className="text-[10px] font-bold text-gray-600">Easy</p>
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
