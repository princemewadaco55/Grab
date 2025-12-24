import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { Ticket, Copy } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

interface Coupon {
    id: string;
    code: string;
    description: string;
    discount_amount: number;
    min_order_value: number;
    valid_until: string;
}

export default function CouponsPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        const fetchUserAndCoupons = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { navigate('/login'); return; }
            setUser(user);

            const { data, error } = await supabase
                .from('coupons')
                .select('*')
                .gt('valid_until', new Date().toISOString())
                .eq('is_active', true)
                .order('valid_until', { ascending: true });

            if (error) {
                console.error('Error fetching coupons:', error);
            } else {
                setCoupons(data || []);
            }
            setLoading(false);
        };
        fetchUserAndCoupons();
    }, [navigate]);

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        addToast('Coupon code copied!', 'success');
    };

    if (loading) return null;

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-10">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <AccountSidebar user={user} />
                        <div className="flex-1 bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded min-h-[500px] p-8">
                            <h1 className="text-xl font-semibold text-gray-900 mb-8">My Coupons</h1>

                            {coupons.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-[350px]">
                                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                        <Ticket size={40} className="text-gray-300" />
                                    </div>
                                    <p className="text-lg text-gray-900 font-medium">No coupons available right now</p>
                                    <p className="text-gray-500 text-base mt-2">Check back later for exciting offers!</p>
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {coupons.map((coupon) => (
                                        <div key={coupon.id} className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col sm:flex-row gap-5 relative bg-[#f5faff] overflow-hidden group hover:shadow-md transition-shadow">
                                            <div className="w-[8px] bg-[#2874f0] absolute left-0 top-0 bottom-0 rounded-l-lg"></div>

                                            <div className="flex-1 pl-4">
                                                <div className="flex items-center gap-4 mb-2">
                                                    <span className="text-[#388e3c] font-bold text-xl">{coupon.code}</span>
                                                    <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded font-bold uppercase">
                                                        Active
                                                    </span>
                                                </div>
                                                <div className="text-gray-900 text-base font-medium mb-2">
                                                    Save ₹{coupon.discount_amount} on orders above ₹{coupon.min_order_value}
                                                </div>
                                                <div className="text-gray-500 text-base leading-relaxed">
                                                    {coupon.description}
                                                </div>
                                                <div className="text-gray-400 text-sm mt-3">
                                                    Valid until {new Date(coupon.valid_until).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => copyCode(coupon.code)}
                                                className="self-center flex items-center gap-3 text-[#2874f0] font-semibold text-base hover:bg-blue-50 px-6 py-3 rounded transition-colors"
                                            >
                                                <Copy size={18} />
                                                COPY CODE
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
