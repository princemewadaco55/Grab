import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronRight, CreditCard, Truck, CheckCircle, ShieldCheck } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

type Step = 'shipping' | 'payment' | 'review';

export default function CheckoutPage() {
    const [step, setStep] = useState<Step>('shipping');
    const [loading, setLoading] = useState(false);
    const { cart, total, clearCart, itemCount } = useCart();
    const { toasts, addToast, removeToast } = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        cardNumber: '',
        expiry: '',
        cvv: ''
    });

    if (cart.length === 0 && step !== 'review') {
        return (
            <div className="min-h-screen bg-mesh flex flex-col">
                <Header cartItemCount={0} />
                <main className="flex-1 flex items-center justify-center p-6">
                    <div className="text-center bg-white/80 backdrop-blur-xl p-12 rounded-[40px] shadow-2xl border border-white max-w-md w-full">
                        <div className="mb-6 inline-flex items-center justify-center h-20 w-20 rounded-full bg-gray-50 text-gray-300">
                            <Truck size={40} />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 mb-4">Your cart is empty</h2>
                        <p className="text-gray-500 mb-8">You need to add some items to your cart before you can checkout.</p>
                        <Link to="/" className="btn-ripple inline-block gradient-primary px-8 py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl">
                            Start Shopping
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handlePlaceOrder = async () => {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            addToast("Please login to place an order", "warning");
            navigate('/login');
            return;
        }

        setLoading(true);
        addToast("Processing your order...", "info");

        try {
            // 1. Create the order
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    total: total * 1.18, // Total with tax
                    status: 'pending',
                    shipping_address: form
                })
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create order items
            const orderItems = cart.map(item => ({
                order_id: order.id,
                product_id: item.product.id,
                quantity: item.quantity,
                price: item.product.price
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            // 3. Success
            addToast("Order placed successfully!", "success");
            clearCart();
            navigate('/order-success');
        } catch (error: any) {
            addToast(error.message || "Failed to place order", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col">
            <Header cartItemCount={itemCount} onCartClick={() => { }} />

            <main className="flex-1 py-12 md:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    {/* Stepper */}
                    <div className="mb-12 flex justify-center">
                        <div className="flex items-center gap-4 bg-white/80 backdrop-blur-md px-8 py-4 rounded-3xl shadow-sm border border-gray-100">
                            <div className={`flex items-center gap-2 ${step === 'shipping' ? 'text-primary-600' : 'text-gray-400'}`}>
                                <span className={`h-6 w-6 flex items-center justify-center rounded-full text-[10px] font-black ${step === 'shipping' ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>1</span>
                                <span className="text-xs font-black uppercase tracking-widest">Shipping</span>
                            </div>
                            <ChevronRight size={14} className="text-gray-200" />
                            <div className={`flex items-center gap-2 ${step === 'payment' ? 'text-primary-600' : 'text-gray-400'}`}>
                                <span className={`h-6 w-6 flex items-center justify-center rounded-full text-[10px] font-black ${step === 'payment' ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>2</span>
                                <span className="text-xs font-black uppercase tracking-widest">Payment</span>
                            </div>
                            <ChevronRight size={14} className="text-gray-200" />
                            <div className={`flex items-center gap-2 ${step === 'review' ? 'text-primary-600' : 'text-gray-400'}`}>
                                <span className={`h-6 w-6 flex items-center justify-center rounded-full text-[10px] font-black ${step === 'review' ? 'bg-primary-600 text-white' : 'bg-gray-100'}`}>3</span>
                                <span className="text-xs font-black uppercase tracking-widest">Review</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-12 lg:grid-cols-3">
                        {/* Form Section */}
                        <div className="lg:col-span-2 space-y-8">
                            {step === 'shipping' && (
                                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 animate-fade-in">
                                    <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-3">
                                        <Truck className="text-primary-500" />
                                        Shipping Details
                                    </h2>
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400">Full Name</label>
                                            <input name="fullName" value={form.fullName} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="John Doe" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400">Email Address</label>
                                            <input name="email" value={form.email} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="john@example.com" />
                                        </div>
                                        <div className="md:col-span-2 space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400">Street Address</label>
                                            <input name="address" value={form.address} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="123 Luxury Lane" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400">City</label>
                                            <input name="city" value={form.city} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="Mumbai" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-black uppercase tracking-widest text-gray-400">State / ZIP</label>
                                            <div className="flex gap-4">
                                                <input name="state" value={form.state} onChange={handleInputChange} className="w-1/2 rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="MH" />
                                                <input name="zipCode" value={form.zipCode} onChange={handleInputChange} className="w-1/2 rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="400001" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="sticky bottom-0 -mx-8 -mb-8 p-8 bg-white/95 backdrop-blur-sm border-t border-gray-100 rounded-b-[32px] mt-8">
                                        <button onClick={() => setStep('payment')} className="group btn-ripple w-full gradient-primary py-5 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95">
                                            Continue to Payment
                                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 'payment' && (
                                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 animate-slide-in-right">
                                    <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-3">
                                        <CreditCard className="text-primary-500" />
                                        Payment Method
                                    </h2>
                                    <div className="space-y-8">
                                        <div className="p-6 rounded-3xl bg-mesh-vibrant text-white shadow-xl relative overflow-hidden group">
                                            <div className="relative z-10">
                                                <div className="flex justify-between items-start mb-12">
                                                    <CreditCard size={32} />
                                                    <span className="text-sm font-black italic tracking-widest">PREMIUM CARD</span>
                                                </div>
                                                <p className="text-xl font-mono tracking-[0.2em] mb-4">**** **** **** 1234</p>
                                                <div className="flex justify-between items-end">
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Card Holder</p>
                                                        <p className="font-bold">{form.fullName || 'YOUR NAME'}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Expires</p>
                                                        <p className="font-bold">12/30</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="absolute top-0 right-0 h-40 w-40 bg-white/10 rounded-full -mr-20 -mt-20 group-hover:scale-110 transition-transform"></div>
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-gray-400">Card Number</label>
                                                <input name="cardNumber" value={form.cardNumber} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="0000 0000 0000 0000" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-gray-400">Expiry Date</label>
                                                <input name="expiry" value={form.expiry} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="MM/YY" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-black uppercase tracking-widest text-gray-400">CVV</label>
                                                <input name="cvv" value={form.cvv} onChange={handleInputChange} className="w-full rounded-2xl bg-gray-50 border-2 border-transparent py-4 px-6 outline-none transition-all focus:bg-white focus:border-primary-100" placeholder="123" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="sticky bottom-0 -mx-8 -mb-8 p-8 bg-white/95 backdrop-blur-sm border-t border-gray-100 rounded-b-[32px] mt-8 flex gap-4">
                                        <button onClick={() => setStep('shipping')} className="px-8 py-5 rounded-2xl border-2 border-gray-100 text-gray-500 font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all">Back</button>
                                        <button onClick={() => setStep('review')} className="flex-1 group btn-ripple gradient-primary py-5 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95">
                                            Review Order
                                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 'review' && (
                                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 animate-slide-in-right">
                                    <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-3">
                                        <CheckCircle className="text-primary-500" />
                                        Order Review
                                    </h2>

                                    <div className="space-y-8">
                                        <div className="grid gap-8 md:grid-cols-2">
                                            <div className="p-6 rounded-2xl bg-gray-50">
                                                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Shipping To</h3>
                                                <p className="font-bold text-gray-900">{form.fullName}</p>
                                                <p className="text-gray-500">{form.address}</p>
                                                <p className="text-gray-500">{form.city}, {form.state} {form.zipCode}</p>
                                            </div>
                                            <div className="p-6 rounded-2xl bg-gray-50">
                                                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Payment Method</h3>
                                                <p className="font-bold text-gray-900">Credit Card</p>
                                                <p className="text-gray-500">Ending in {form.cardNumber.slice(-4) || '1234'}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Order Items</h3>
                                            {cart.map(item => (
                                                <div key={item.product.id} className="flex justify-between items-center py-4 border-b border-gray-50 last:border-0">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-16 w-16 bg-gray-100 rounded-xl overflow-hidden shadow-sm">
                                                            <img src={item.product.image || ''} className="h-full w-full object-cover" />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 line-clamp-1">{item.product.name}</p>
                                                            <p className="text-xs text-gray-500">x{item.quantity}</p>
                                                        </div>
                                                    </div>
                                                    <p className="font-black text-primary-600">₹{(item.product.price * item.quantity).toFixed(2)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="sticky bottom-0 -mx-8 -mb-8 p-8 bg-white/95 backdrop-blur-sm border-t border-gray-100 rounded-b-[32px] mt-8 flex gap-4">
                                        <button onClick={() => setStep('payment')} className="px-8 py-5 rounded-2xl border-2 border-gray-100 text-gray-500 font-black text-xs uppercase tracking-widest hover:bg-gray-50 transition-all">Back</button>
                                        <button
                                            onClick={handlePlaceOrder}
                                            disabled={loading}
                                            className="flex-1 btn-ripple gradient-primary py-5 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95"
                                        >
                                            {loading ? 'Processing...' : 'Place Order Now'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Order Summary Sidebar */}
                        <div className="space-y-8">
                            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 sticky top-32">
                                <h3 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-widest border-b pb-4 border-gray-50">Summary</h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest">Subtotal</span>
                                        <span className="font-black text-gray-900">₹{total.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest">Shipping</span>
                                        <span className="text-green-500 font-black uppercase tracking-widest">Free</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest">Tax (18%)</span>
                                        <span className="font-black text-gray-900">₹{(total * 0.18).toFixed(2)}</span>
                                    </div>
                                    <div className="pt-6 border-t flex justify-between items-end">
                                        <span className="text-xs font-black uppercase tracking-widest text-primary-500">Total Amount</span>
                                        <span className="text-3xl font-black text-primary-600">₹{(total * 1.18).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="mt-8 p-6 rounded-2xl bg-gray-50 space-y-3">
                                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-green-600">
                                        <ShieldCheck size={16} />
                                        Secure Checkout
                                    </div>
                                    <p className="text-[10px] text-gray-400 leading-relaxed font-bold">
                                        Your personal data will be used to process your order and support your experience throughout this website.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div >
            </main >

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div >
    );
}
