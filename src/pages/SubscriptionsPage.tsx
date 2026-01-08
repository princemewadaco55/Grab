import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { supabase } from '../supabase';
import { Crown, Check, Sparkles } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface SubscriptionPlan {
    id: string;
    name: string;
    price: number;
    duration_months: number;
    benefits: string[];
}

export default function SubscriptionsPage() {
    const navigate = useNavigate();
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentSubscription, setCurrentSubscription] = useState<string | null>(null);
    const [subscriptionValidUntil, setSubscriptionValidUntil] = useState<string | null>(null);
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        // Fetch plans
        const { data: plansData, error } = await supabase
            .from('subscription_plans')
            .select('*')
            .eq('is_active', true)
            .order('price', { ascending: true });

        if (error) {
            console.error('Error fetching plans:', error);
        } else {
            setPlans(plansData || []);
        }

        // Fetch current user's subscription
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
                    setCurrentSubscription(profile.subscription_tier);
                    setSubscriptionValidUntil(profile.subscription_valid_until);
                }
            }
        }
        setLoading(false);
    };

    const handleSelectPlan = async (plan: SubscriptionPlan) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            addToast('Please login to subscribe', 'warning');
            navigate('/login');
            return;
        }

        // Navigate to subscription checkout with the selected plan
        navigate('/subscription-checkout', { state: { plan } });
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-12">
                <div className="mx-auto max-w-[1000px] px-4">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-4 shadow-lg">
                            <Crown size={32} className="text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2">Grab Plus Membership</h1>
                        <p className="text-gray-500 max-w-lg mx-auto">Unlock exclusive benefits, early access to sales, and free delivery on all orders.</p>
                    </div>

                    {/* Current Subscription Badge */}
                    {currentSubscription && (
                        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6 mb-8 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
                                    <Crown size={24} className="text-white" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-bold text-gray-900">
                                            {currentSubscription.replace(/_/g, ' ').toUpperCase()} Member
                                        </span>
                                        <Sparkles size={16} className="text-yellow-500" />
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        Valid until {subscriptionValidUntil && formatDate(subscriptionValidUntil)}
                                    </div>
                                </div>
                            </div>
                            <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold">
                                Active
                            </div>
                        </div>
                    )}

                    {/* Plans Grid */}
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin h-8 w-8 border-2 border-[#2874f0] rounded-full border-t-transparent" />
                        </div>
                    ) : plans.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                            <Crown size={48} className="mx-auto text-gray-300 mb-4" />
                            <p className="text-gray-500">No subscription plans available at the moment.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-3 gap-6">
                            {plans.map((plan, index) => {
                                const isCurrentPlan = currentSubscription === plan.name.toLowerCase().replace(/\s+/g, '_');
                                const isPopular = index === 1; // Middle plan is "popular"

                                return (
                                    <div
                                        key={plan.id}
                                        className={`relative bg-white rounded-2xl overflow-hidden shadow-lg border-2 transition-all hover:shadow-xl ${isCurrentPlan ? 'border-green-400' : isPopular ? 'border-[#2874f0]' : 'border-transparent'
                                            }`}
                                    >
                                        {/* Popular Badge */}
                                        {isPopular && !isCurrentPlan && (
                                            <div className="absolute top-0 inset-x-0 bg-[#2874f0] text-white text-center py-1 text-[11px] font-bold uppercase tracking-wider">
                                                Most Popular
                                            </div>
                                        )}

                                        {/* Active Badge */}
                                        {isCurrentPlan && (
                                            <div className="absolute top-0 inset-x-0 bg-green-500 text-white text-center py-1 text-[11px] font-bold uppercase tracking-wider">
                                                Your Current Plan
                                            </div>
                                        )}

                                        <div className={`p-8 ${(isPopular || isCurrentPlan) ? 'pt-12' : ''}`}>
                                            <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                                            <div className="flex items-baseline gap-1 mb-6">
                                                <span className="text-4xl font-black text-[#2874f0]">₹{plan.price}</span>
                                                <span className="text-gray-500">/ {plan.duration_months === 12 ? 'year' : `${plan.duration_months} mo`}</span>
                                            </div>

                                            <ul className="space-y-4 mb-8">
                                                {plan.benefits?.map((benefit, i) => (
                                                    <li key={i} className="flex items-start gap-3">
                                                        <div className="mt-1 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                                                            <Check size={12} className="text-green-600" />
                                                        </div>
                                                        <span className="text-gray-600 text-sm font-medium">{benefit}</span>
                                                    </li>
                                                ))}
                                                {(!plan.benefits || plan.benefits.length === 0) && (
                                                    <li className="text-gray-400 text-sm italic">Free delivery on all orders</li>
                                                )}
                                            </ul>

                                            <button
                                                onClick={() => handleSelectPlan(plan)}
                                                disabled={isCurrentPlan}
                                                className={`w-full py-3 rounded-xl font-bold uppercase tracking-wide transition-all ${isCurrentPlan
                                                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                                    : 'bg-[#fb641b] text-white hover:shadow-lg hover:bg-[#ff7d3b]'
                                                    }`}
                                            >
                                                {isCurrentPlan ? 'Current Plan' : 'Subscribe Now'}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Benefits Section */}
                    <div className="mt-16 text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8">Why Join Grab Plus?</h2>
                        <div className="grid md:grid-cols-4 gap-6">
                            {[
                                { title: 'Free Delivery', desc: 'On all orders, always' },
                                { title: 'Early Access', desc: 'Be first to shop sales' },
                                { title: 'Extra Discounts', desc: 'Members-only prices' },
                                { title: 'Priority Support', desc: '24/7 dedicated help' }
                            ].map((item, i) => (
                                <div key={i} className="bg-white p-6 rounded-xl shadow-sm">
                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Check size={20} className="text-[#2874f0]" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
                                    <p className="text-sm text-gray-500">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
