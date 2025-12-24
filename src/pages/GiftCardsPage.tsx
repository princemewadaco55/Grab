import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import ToastContainer from '../components/Toast';

export default function GiftCardsPage() {
    const { toasts, addToast, removeToast } = useToast();
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [cardNumber, setCardNumber] = useState('');
    const [pin, setPin] = useState('');

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);
            setLoading(false);
        };
        fetchUser();
    }, [navigate]);

    const handleApply = (e: React.FormEvent) => {
        e.preventDefault();
        if (cardNumber.length < 16 || pin.length < 6) {
            addToast('Invalid Card Details', 'error');
            return;
        }
        addToast('Gift Card Added Successfully', 'success');
        setCardNumber('');
        setPin('');
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#f1f3f6]">
                <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#2874f0] border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />
            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-10">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <AccountSidebar user={user} />

                        <div className="flex-1 bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded min-h-[500px] p-8">
                            <h1 className="text-xl font-semibold text-gray-900 mb-10">Gift Cards</h1>

                            {/* Balance Card */}
                            <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50 border border-gray-200 rounded p-6 mb-10 max-w-lg">
                                <div>
                                    <h2 className="text-base text-gray-500 mb-2">Total Balance</h2>
                                    <div className="text-4xl font-bold text-gray-900">₹0</div>
                                </div>
                                <img
                                    src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/gift-card_5f58c4.png"
                                    alt="Gift Card"
                                    className="h-16 w-auto"
                                />
                            </div>

                            <div className="border-t border-gray-100 my-10"></div>

                            {/* Add Gift Card Form */}
                            <h2 className="text-lg font-semibold text-gray-900 mb-8">Add A Gift Card</h2>
                            <form onSubmit={handleApply} className="max-w-xl">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div>
                                        <label className="block text-sm text-gray-500 font-medium mb-3">Voucher Number</label>
                                        <input
                                            type="text"
                                            value={cardNumber}
                                            onChange={(e) => setCardNumber(e.target.value)}
                                            className="w-full h-14 border-2 border-gray-200 px-4 text-base rounded focus:outline-none focus:border-[#2874f0]"
                                            placeholder="Enter 16-digit card number"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-500 font-medium mb-3">Voucher PIN</label>
                                        <input
                                            type="password"
                                            value={pin}
                                            onChange={(e) => setPin(e.target.value)}
                                            className="w-full h-14 border-2 border-gray-200 px-4 text-base rounded focus:outline-none focus:border-[#2874f0]"
                                            placeholder="Enter 6-digit PIN"
                                            required
                                        />
                                    </div>
                                </div>
                                <button type="submit" className="bg-[#fb641b] text-white font-semibold px-10 py-4 h-14 uppercase text-base shadow-md rounded hover:shadow-lg transition-shadow">
                                    Apply
                                </button>
                            </form>

                            <div className="border-t border-gray-100 my-10"></div>

                            {/* Transaction History */}
                            <h2 className="text-lg font-semibold text-gray-900 mb-6">Your Transactions</h2>
                            <div className="text-gray-500 text-base text-center py-12 bg-gray-50 rounded">
                                No transaction history available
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
