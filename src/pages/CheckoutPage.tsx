import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
    CreditCard,
    Truck,
    ShieldCheck,
    Banknote,
    Smartphone,
    Building,
    Wallet,
    Tag,
    Crown
} from "lucide-react";
import { useCart } from "../hooks/useCart";
import { useToast } from "../hooks/useToast";
import { supabase } from "../supabase";
import Footer from "../components/Footer";
import ToastContainer from "../components/Toast";

type Step = "shipping" | "payment";
type PaymentMethod = "card" | "upi" | "netbanking" | "cod";

export default function CheckoutPage() {
    const [step, setStep] = useState<Step>("shipping");
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
    const [loading, setLoading] = useState(false);

    // Coupon State
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
    const [couponLoading, setCouponLoading] = useState(false);

    // Subscription State
    const [isSubscriber, setIsSubscriber] = useState(false);
    const [subscriptionTier, setSubscriptionTier] = useState<string | null>(null);

    const { cart, total, clearCart } = useCart();
    const { toasts, addToast, removeToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    // Get initial coupon from Cart page if passed
    const initialCoupon = location.state?.appliedCoupon || null;

    useEffect(() => {
        if (initialCoupon && !appliedCoupon) {
            setAppliedCoupon(initialCoupon);
        }
        checkSubscriptionStatus();
    }, []);

    const checkSubscriptionStatus = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data: profile } = await supabase
                .from('profiles')
                .select('subscription_tier, subscription_valid_until')
                .eq('id', user.id)
                .single();

            if (profile?.subscription_valid_until) {
                const validUntil = new Date(profile.subscription_valid_until);
                if (validUntil > new Date()) {
                    setIsSubscriber(true);
                    setSubscriptionTier(profile.subscription_tier);
                }
            }
        }
    };

    // Calculations
    const subtotal = total;
    const couponDiscount = appliedCoupon?.discount_amount || 0;
    const deliveryCharge = isSubscriber ? 0 : (subtotal > 500 ? 0 : 40);
    const tax = (subtotal - couponDiscount) * 0.18;
    const grandTotal = subtotal - couponDiscount + tax + deliveryCharge;

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        cardNumber: "",
        expiry: "",
        cvv: "",
        upiId: "",
        bankName: ""
    });

    /* -------------------- Guards -------------------- */
    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col">
                <main className="flex-1 flex items-center justify-center p-6">
                    <div className="text-center bg-white p-12 rounded-[2px] shadow-sm border border-gray-200 max-w-md w-full">
                        <Truck size={40} className="mx-auto mb-6 text-gray-300" />
                        <h2 className="text-2xl font-medium text-gray-900 mb-4">
                            Your cart is empty
                        </h2>
                        <p className="text-gray-500 mb-8">
                            Add some items before checking out.
                        </p>
                        <Link
                            to="/"
                            className="inline-block bg-[#2874f0] text-white font-medium text-[14px] px-8 py-3 rounded-[2px] shadow-sm uppercase"
                        >
                            Shop Now
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    /* -------------------- Helpers -------------------- */
    const updateField = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const isShippingValid = () => {
        const { fullName, email, address, city, state, zipCode } = form;
        return (
            fullName.trim() &&
            email.includes("@") &&
            address.trim() &&
            city.trim() &&
            state.trim() &&
            zipCode.trim()
        );
    };

    /* -------------------- Coupon Logic -------------------- */
    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) {
            addToast('Please enter a coupon code', 'warning');
            return;
        }
        setCouponLoading(true);

        // Get current date in YYYY-MM-DD format for comparison
        const today = new Date().toISOString().split('T')[0];

        const { data: coupon, error } = await supabase
            .from('coupons')
            .select('*')
            .ilike('code', couponCode.trim())
            .eq('is_active', true)
            .gte('valid_until', today)
            .single();

        if (error || !coupon) {
            console.log('Coupon lookup error:', error);
            addToast('Invalid or expired coupon code', 'error');
        } else if (coupon.min_order_value && subtotal < coupon.min_order_value) {
            addToast(`Minimum order value for this coupon is ₹${coupon.min_order_value}`, 'warning');
        } else {
            setAppliedCoupon(coupon);
            addToast(`Coupon "${coupon.code}" applied! You save ₹${coupon.discount_amount}`, 'success');
        }
        setCouponLoading(false);
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponCode('');
        addToast('Coupon removed', 'info');
    };

    /* -------------------- Actions -------------------- */
    const handlePlaceOrder = async () => {
        if (loading) return;

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            addToast("Please login to place an order", "warning");
            navigate("/login");
            return;
        }

        setLoading(true);
        addToast("Processing your order...", "info");

        try {
            const { data: order, error } = await supabase
                .from("orders")
                .insert({
                    user_id: user.id,
                    total_amount: Number(grandTotal.toFixed(2)),
                    status: "pending",
                    shipping_address: {
                        ...form,
                        paymentMethod,
                        appliedCoupon: appliedCoupon ? appliedCoupon.code : null,
                        isSubscriber
                    },
                })
                .select()
                .single();

            if (error) throw error;

            const orderItems = cart.map((item) => ({
                order_id: order.id,
                product_id: item.product.id,
                quantity: item.quantity,
                unit_price: item.product.price,
            }));

            const { error: itemsError } = await supabase
                .from("order_items")
                .insert(orderItems);

            if (itemsError) throw itemsError;

            clearCart();
            addToast("Order placed successfully!", "success");
            navigate("/order-success");
        } catch (err: any) {
            console.error('Order placement error:', err);
            addToast(err.message || "Order failed", "error");
        } finally {
            setLoading(false);
        }
    };

    /* -------------------- UI -------------------- */
    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <main className="flex-1 py-8">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-4">

                            {/* Step 1: Login (Mocked as Done) */}
                            <div className="bg-white p-4 shadow-sm rounded-[2px] flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <span className="bg-gray-100 text-[#2874f0] font-medium px-2 text-[12px]">1</span>
                                    <div>
                                        <div className="text-gray-500 font-medium uppercase text-[12px]">Login</div>
                                        <div className="text-gray-900 font-bold text-[14px]">+91 9999999999</div>
                                    </div>
                                </div>
                                <button className="text-[#2874f0] font-medium text-[14px] border border-gray-200 px-4 py-1 rounded-[2px]">CHANGE</button>
                            </div>

                            {/* Step 2: Shipping */}
                            <div className={`bg-white shadow-sm rounded-[2px] ${step === 'shipping' ? 'pb-6' : ''}`}>
                                <div className={`p-4 flex items-center gap-4 ${step === 'shipping' ? 'bg-[#2874f0] text-white' : 'bg-white text-gray-500'}`}>
                                    <span className={`px-2 text-[12px] font-medium ${step === 'shipping' ? 'bg-white text-[#2874f0]' : 'bg-gray-100'}`}>2</span>
                                    <div className="font-medium uppercase text-[14px]">Delivery Address</div>
                                </div>
                                {step === 'shipping' && (
                                    <div className="p-6">
                                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                                            <input type="text" name="fullName" placeholder="Full Name" value={form.fullName} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                            <input type="email" name="email" placeholder="Email" value={form.email} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                        </div>
                                        <input type="text" name="address" placeholder="Address (Area and Street)" value={form.address} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] mb-4 focus:border-[#2874f0] outline-none text-[14px]" />
                                        <div className="grid md:grid-cols-3 gap-4 mb-6">
                                            <input type="text" name="city" placeholder="City" value={form.city} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                            <input type="text" name="state" placeholder="State" value={form.state} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                            <input type="text" name="zipCode" placeholder="Zip Code" value={form.zipCode} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                        </div>
                                        <button onClick={() => {
                                            if (!isShippingValid()) {
                                                addToast("Please complete all shipping fields", "warning");
                                                return;
                                            }
                                            setStep("payment");
                                        }} className="bg-[#fb641b] text-white font-medium text-[14px] px-8 py-3 rounded-[2px] shadow-sm uppercase hover:bg-[#ff7d3b]">
                                            Deliver Here
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Step 3: Payment */}
                            <div className={`bg-white shadow-sm rounded-[2px] ${step === 'payment' ? 'pb-6' : ''}`}>
                                <div className={`p-4 flex items-center gap-4 ${step === 'payment' ? 'bg-[#2874f0] text-white' : 'bg-white text-gray-500'}`}>
                                    <span className={`px-2 text-[12px] font-medium ${step === 'payment' ? 'bg-white text-[#2874f0]' : 'bg-gray-100'}`}>3</span>
                                    <div className="font-medium uppercase text-[14px]">Payment Options</div>
                                </div>
                                {step === 'payment' && (
                                    <div className="flex min-h-[400px]">
                                        {/* Sidebar for Methods */}
                                        <div className="w-[200px] bg-gray-50 border-r border-gray-200">
                                            <div
                                                onClick={() => setPaymentMethod('upi')}
                                                className={`p-4 cursor-pointer flex items-center gap-2 text-[14px] ${paymentMethod === 'upi' ? 'bg-white border-l-4 border-[#2874f0] text-[#2874f0] font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                                            >
                                                <Smartphone size={18} /> UPI
                                            </div>
                                            <div
                                                onClick={() => setPaymentMethod('card')}
                                                className={`p-4 cursor-pointer flex items-center gap-2 text-[14px] ${paymentMethod === 'card' ? 'bg-white border-l-4 border-[#2874f0] text-[#2874f0] font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                                            >
                                                <CreditCard size={18} /> Credit / Debit / ATM Card
                                            </div>
                                            <div
                                                onClick={() => setPaymentMethod('netbanking')}
                                                className={`p-4 cursor-pointer flex items-center gap-2 text-[14px] ${paymentMethod === 'netbanking' ? 'bg-white border-l-4 border-[#2874f0] text-[#2874f0] font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                                            >
                                                <Building size={18} /> Net Banking
                                            </div>
                                            <div
                                                onClick={() => setPaymentMethod('cod')}
                                                className={`p-4 cursor-pointer flex items-center gap-2 text-[14px] ${paymentMethod === 'cod' ? 'bg-white border-l-4 border-[#2874f0] text-[#2874f0] font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                                            >
                                                <Banknote size={18} /> Cash on Delivery
                                            </div>
                                        </div>

                                        {/* Content Area */}
                                        <div className="flex-1 p-6">
                                            {paymentMethod === 'card' && (
                                                <div className="max-w-[400px]">
                                                    <input type="text" name="cardNumber" placeholder="Card Number" value={form.cardNumber} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px] mb-4" />
                                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                                        <input type="text" name="expiry" placeholder="MM/YY" value={form.expiry} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                                        <input type="text" name="cvv" placeholder="CVV" value={form.cvv} onChange={updateField} maxLength={3} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]" />
                                                    </div>
                                                    <button onClick={handlePlaceOrder} disabled={loading} className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b]">
                                                        {loading ? "Processing..." : `PAY ₹${grandTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                                                    </button>
                                                </div>
                                            )}

                                            {paymentMethod === 'upi' && (
                                                <div className="max-w-[400px]">
                                                    <div className="text-[14px] text-gray-600 mb-4">Enter your VPA</div>
                                                    <input type="text" name="upiId" placeholder="e.g. mobilenumber@upi" value={form.upiId} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px] mb-6" />
                                                    <button onClick={handlePlaceOrder} disabled={loading} className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b]">
                                                        {loading ? "Processing..." : "VERIFY & PAY"}
                                                    </button>
                                                </div>
                                            )}

                                            {paymentMethod === 'netbanking' && (
                                                <div className="max-w-[400px]">
                                                    <div className="text-[14px] text-gray-600 mb-4">Select your Bank</div>
                                                    <select name="bankName" value={form.bankName} onChange={updateField} className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px] mb-6 bg-white">
                                                        <option value="">Select Bank</option>
                                                        <option value="hdfc">HDFC Bank</option>
                                                        <option value="sbi">SBI</option>
                                                        <option value="icici">ICICI Bank</option>
                                                        <option value="axis">Axis Bank</option>
                                                    </select>
                                                    <button onClick={handlePlaceOrder} disabled={loading} className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b]">
                                                        {loading ? "Processing..." : `PAY ₹${grandTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                                                    </button>
                                                </div>
                                            )}

                                            {paymentMethod === 'cod' && (
                                                <div className="max-w-[400px]">
                                                    <div className="flex items-center gap-3 mb-6 p-4 bg-orange-50 border border-orange-100 rounded-[2px]">
                                                        <Wallet className="text-orange-500" />
                                                        <span className="text-gray-700 text-[14px] font-medium">Pay using Cash / UPI at the time of delivery</span>
                                                    </div>
                                                    <button onClick={handlePlaceOrder} disabled={loading} className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b]">
                                                        {loading ? "Processing..." : "CONFIRM ORDER"}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Order Summary Sidebar */}
                        <div className="lg:col-span-1 space-y-4">
                            {/* Coupon Section */}
                            <div className="bg-white rounded-[2px] shadow-sm border border-gray-200 p-4">
                                <div className="flex items-center gap-2 text-gray-600 font-medium uppercase text-[12px] mb-3">
                                    <Tag size={14} /> Apply Coupon
                                </div>
                                {appliedCoupon ? (
                                    <div className="flex items-center justify-between bg-green-50 border border-green-100 rounded-[2px] p-3">
                                        <div>
                                            <div className="text-green-700 font-bold text-[14px]">{appliedCoupon.code}</div>
                                            <div className="text-green-600 text-[12px]">You save ₹{appliedCoupon.discount_amount}</div>
                                        </div>
                                        <button onClick={handleRemoveCoupon} className="text-red-500 font-bold text-[12px] uppercase">Remove</button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                            placeholder="Enter coupon code"
                                            className="flex-1 border border-gray-300 rounded-[2px] px-3 py-2 text-[14px] outline-none focus:border-[#2874f0] uppercase"
                                        />
                                        <button
                                            onClick={handleApplyCoupon}
                                            disabled={couponLoading}
                                            className="text-[#2874f0] font-bold text-[13px] px-4 uppercase disabled:opacity-50"
                                        >
                                            {couponLoading ? '...' : 'Apply'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Price Details */}
                            <div className="bg-white rounded-[2px] shadow-sm border border-gray-200 sticky top-24">
                                <h2 className="text-gray-500 font-medium uppercase text-[14px] p-4 border-b border-gray-100">Price Details</h2>
                                <div className="p-4 space-y-4">
                                    <div className="flex justify-between text-[16px]">
                                        <span className="text-gray-900">Price ({cart.length} items)</span>
                                        <span className="text-gray-900">₹{subtotal.toLocaleString()}</span>
                                    </div>
                                    {appliedCoupon && (
                                        <div className="flex justify-between text-[16px]">
                                            <span className="text-gray-900">Coupon Discount</span>
                                            <span className="text-[#388e3c]">- ₹{couponDiscount}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-[16px]">
                                        <span className="text-gray-900">Delivery Charges</span>
                                        {isSubscriber ? (
                                            <span className="text-[#388e3c] flex items-center gap-1"><Crown size={14} className="text-yellow-500" /> FREE</span>
                                        ) : deliveryCharge === 0 ? (
                                            <span className="text-[#388e3c]">FREE</span>
                                        ) : (
                                            <span className="text-gray-900">₹{deliveryCharge}</span>
                                        )}
                                    </div>
                                    <div className="flex justify-between text-[16px]">
                                        <span className="text-gray-900">Tax (18%)</span>
                                        <span className="text-gray-900">₹{tax.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                                    </div>

                                    <div className="border-t border-dashed border-gray-200 pt-4 mt-4">
                                        <div className="flex justify-between text-[18px] font-bold">
                                            <span className="text-gray-900">Total Payable</span>
                                            <span className="text-gray-900">₹{grandTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                                        </div>
                                    </div>
                                </div>
                                {isSubscriber && (
                                    <div className="p-3 border-t border-gray-100 bg-yellow-50 flex items-center gap-2 text-yellow-700 text-[12px]">
                                        <Crown size={16} className="text-yellow-500" />
                                        <span className="font-medium">Grab Plus member - Free delivery on all orders!</span>
                                    </div>
                                )}
                                <div className="p-4 border-t border-gray-100 flex items-center gap-2 text-gray-500 text-[12px] bg-white">
                                    <ShieldCheck size={28} className="text-gray-400 fill-gray-100" />
                                    Safe and Secure Payments. Easy returns.
                                </div>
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
