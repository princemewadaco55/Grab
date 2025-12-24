import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { CreditCard, Wallet, Plus, Trash2 } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast';

export default function SavedPaymentsPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { toasts, addToast, removeToast } = useToast();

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

    const handleRemove = (type: string) => {
        addToast(`${type} removed successfully`, 'success');
    };

    if (loading) return null;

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
                            <h1 className="text-xl font-semibold text-gray-900 mb-10">Manage Saved Cards & UPI</h1>

                            {/* Saved Cards Section */}
                            <h2 className="text-base font-semibold text-gray-900 uppercase mb-6">Saved Cards</h2>

                            <div className="border-2 border-gray-200 rounded p-6 flex items-center justify-between mb-5 hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center">
                                        <CreditCard className="text-[#2874f0]" size={24} />
                                    </div>
                                    <div>
                                        <div className="text-base font-semibold text-gray-900 mb-1">HDFC Bank Debit Card</div>
                                        <div className="text-sm text-gray-500">**** **** **** 4589</div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleRemove('Card')}
                                    className="text-red-500 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>

                            <button className="flex items-center gap-3 text-[#2874f0] font-semibold text-base uppercase border-2 border-dashed border-gray-300 w-full p-5 mb-10 hover:bg-blue-50 hover:border-[#2874f0] transition-colors rounded">
                                <Plus size={20} />
                                Add New Card
                            </button>

                            {/* Saved UPI Section */}
                            <h2 className="text-base font-semibold text-gray-900 uppercase mb-6">Saved UPI</h2>

                            <div className="border-2 border-gray-200 rounded p-6 flex items-center justify-between mb-5 hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center">
                                        <Wallet className="text-green-600" size={24} />
                                    </div>
                                    <div>
                                        <div className="text-base font-semibold text-gray-900 mb-1">Google Pay</div>
                                        <div className="text-sm text-gray-500">prince@oksbi</div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleRemove('UPI')}
                                    className="text-red-500 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>

                            <button className="flex items-center gap-3 text-[#2874f0] font-semibold text-base uppercase border-2 border-dashed border-gray-300 w-full p-5 hover:bg-blue-50 hover:border-[#2874f0] transition-colors rounded">
                                <Plus size={20} />
                                Link New UPI
                            </button>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
