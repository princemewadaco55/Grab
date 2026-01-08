import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { supabase } from '../supabase';
import { Crown, Check, CreditCard, Smartphone, Building, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

type PaymentMethod = 'card' | 'upi' | 'netbanking';

interface SubscriptionPlan {
    id: string;
    name: string;
    price: number;
    duration_months: number;
    benefits: string[];
}

export default function SubscriptionCheckoutPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const plan = location.state?.plan as SubscriptionPlan | null;

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
    const [loading, setLoading] = useState(false);
    const { toasts, addToast, removeToast } = useToast();

    const [form, setForm] = useState({
        cardNumber: '',
        expiry: '',
        cvv: '',
        upiId: '',
        bankName: ''
    });

    useEffect(() => {
        if (!plan) {
            navigate('/subscriptions');
        }
    }, [plan, navigate]);

    if (!plan) return null;

    const updateField = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePayment = async () => {
        // Validate payment fields
        if (paymentMethod === 'card') {
            if (!form.cardNumber || !form.expiry || !form.cvv) {
                addToast('Please fill in all card details', 'warning');
                return;
            }
        } else if (paymentMethod === 'upi') {
            if (!form.upiId || !form.upiId.includes('@')) {
                addToast('Please enter a valid UPI ID', 'warning');
                return;
            }
        } else if (paymentMethod === 'netbanking') {
            if (!form.bankName) {
                addToast('Please select a bank', 'warning');
                return;
            }
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            addToast('Please login to subscribe', 'warning');
            navigate('/login');
            return;
        }

        setLoading(true);
        addToast('Processing payment...', 'info');

        // Simulate payment processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Calculate valid_until date
        const validUntil = new Date();
        validUntil.setMonth(validUntil.getMonth() + plan.duration_months);

        // Update user's subscription in profiles
        const { error } = await supabase
            .from('profiles')
            .update({
                subscription_tier: plan.name.toLowerCase().replace(/\s+/g, '_'),
                subscription_valid_until: validUntil.toISOString()
            })
            .eq('id', user.id);

        if (error) {
            console.error('Subscription error:', error);
            addToast('Subscription update failed. Please try again.', 'error');
            setLoading(false);
            return;
        }

        // Add Notification
        await supabase.from('notifications').insert({
            user_id: user.id,
            title: `[Grab] Welcome to ${plan.name}`,
            message: `Your ${plan.name} subscription is now active until ${validUntil.toLocaleDateString()}!`,
            type: 'order',
            is_read: false
        });

        // Success!
        addToast(`Welcome to ${plan.name}! Your subscription is now active.`, 'success');

        // Redirect to success or subscriptions page
        setTimeout(() => {
            navigate('/subscriptions');
        }, 1500);

        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-8">
                <div className="mx-auto max-w-4xl px-4">
                    {/* Back Button */}
                    <button
                        onClick={() => navigate('/subscriptions')}
                        className="flex items-center gap-2 text-gray-600 hover:text-[#2874f0] mb-6 text-[14px] font-medium"
                    >
                        <ArrowLeft size={18} /> Back to Plans
                    </button>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Payment Methods */}
                        <div className="lg:col-span-2 space-y-4">
                            <div className="bg-white rounded-[2px] shadow-sm overflow-hidden">
                                <div className="bg-[#2874f0] text-white p-4 flex items-center gap-3">
                                    <Crown size={20} />
                                    <span className="font-medium uppercase text-[14px]">Subscribe to {plan.name}</span>
                                </div>

                                <div className="flex min-h-[350px]">
                                    {/* Payment Method Sidebar */}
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
                                            <CreditCard size={18} /> Card
                                        </div>
                                        <div
                                            onClick={() => setPaymentMethod('netbanking')}
                                            className={`p-4 cursor-pointer flex items-center gap-2 text-[14px] ${paymentMethod === 'netbanking' ? 'bg-white border-l-4 border-[#2874f0] text-[#2874f0] font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                                        >
                                            <Building size={18} /> Net Banking
                                        </div>
                                    </div>

                                    {/* Payment Form */}
                                    <div className="flex-1 p-6">
                                        {paymentMethod === 'upi' && (
                                            <div className="max-w-[350px]">
                                                <div className="text-[14px] text-gray-600 mb-4">Enter your UPI ID</div>
                                                <input
                                                    type="text"
                                                    name="upiId"
                                                    value={form.upiId}
                                                    onChange={updateField}
                                                    placeholder="e.g. yourname@upi"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px] mb-6"
                                                />
                                                <button
                                                    onClick={handlePayment}
                                                    disabled={loading}
                                                    className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b] disabled:opacity-50"
                                                >
                                                    {loading ? 'Processing...' : `PAY ₹${plan.price}`}
                                                </button>
                                            </div>
                                        )}

                                        {paymentMethod === 'card' && (
                                            <div className="max-w-[350px]">
                                                <input
                                                    type="text"
                                                    name="cardNumber"
                                                    value={form.cardNumber}
                                                    onChange={updateField}
                                                    placeholder="Card Number"
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px] mb-4"
                                                />
                                                <div className="grid grid-cols-2 gap-4 mb-6">
                                                    <input
                                                        type="text"
                                                        name="expiry"
                                                        value={form.expiry}
                                                        onChange={updateField}
                                                        placeholder="MM/YY"
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]"
                                                    />
                                                    <input
                                                        type="text"
                                                        name="cvv"
                                                        value={form.cvv}
                                                        onChange={updateField}
                                                        placeholder="CVV"
                                                        maxLength={3}
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px]"
                                                    />
                                                </div>
                                                <button
                                                    onClick={handlePayment}
                                                    disabled={loading}
                                                    className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b] disabled:opacity-50"
                                                >
                                                    {loading ? 'Processing...' : `PAY ₹${plan.price}`}
                                                </button>
                                            </div>
                                        )}

                                        {paymentMethod === 'netbanking' && (
                                            <div className="max-w-[350px]">
                                                <div className="text-[14px] text-gray-600 mb-4">Select your Bank</div>
                                                <select
                                                    name="bankName"
                                                    value={form.bankName}
                                                    onChange={updateField}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-[2px] focus:border-[#2874f0] outline-none text-[14px] mb-6 bg-white"
                                                >
                                                    <option value="">Select Bank</option>
                                                    <option value="hdfc">HDFC Bank</option>
                                                    <option value="sbi">SBI</option>
                                                    <option value="icici">ICICI Bank</option>
                                                    <option value="axis">Axis Bank</option>
                                                    <option value="kotak">Kotak Mahindra Bank</option>
                                                </select>
                                                <button
                                                    onClick={handlePayment}
                                                    disabled={loading}
                                                    className="bg-[#fb641b] text-white font-medium text-[16px] px-8 py-3 uppercase shadow-sm rounded-[2px] transition-colors hover:bg-[#ff7d3b] disabled:opacity-50"
                                                >
                                                    {loading ? 'Processing...' : `PAY ₹${plan.price}`}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-[2px] shadow-sm border border-gray-200 sticky top-24">
                                <div className="text-gray-500 font-medium uppercase text-[14px] p-4 border-b border-gray-100">
                                    Order Summary
                                </div>
                                <div className="p-4 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                                            <Crown size={24} className="text-yellow-600" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900">{plan.name} Membership</div>
                                            <div className="text-[12px] text-gray-500">{plan.duration_months} {plan.duration_months === 1 ? 'Month' : plan.duration_months === 12 ? 'Year' : 'Months'}</div>
                                        </div>
                                    </div>

                                    <div className="border-t border-dashed border-gray-200 pt-4">
                                        <div className="text-[12px] text-gray-500 uppercase font-medium mb-2">Benefits Included:</div>
                                        <ul className="space-y-2">
                                            {plan.benefits?.map((benefit, i) => (
                                                <li key={i} className="flex items-start gap-2 text-[13px] text-gray-600">
                                                    <Check size={14} className="text-green-500 mt-0.5 shrink-0" />
                                                    {benefit}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="border-t border-dashed border-gray-200 pt-4">
                                        <div className="flex justify-between text-[18px] font-bold">
                                            <span className="text-gray-900">Total</span>
                                            <span className="text-gray-900">₹{plan.price}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 border-t border-gray-100 flex items-center gap-2 text-gray-500 text-[12px] bg-white">
                                    <ShieldCheck size={24} className="text-gray-400" />
                                    Safe and Secure Payments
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
