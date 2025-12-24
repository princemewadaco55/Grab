import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { Bell } from 'lucide-react';

export default function NotificationsPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { navigate('/login'); return; }
            setUser(user);
            setLoading(false);
        };
        fetchUser();
    }, [navigate]);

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
                            <div className="mb-10">
                                <h1 className="text-2xl font-semibold text-gray-900 mb-2 flex items-center gap-3">
                                    <Bell className="text-[#2874f0]" size={28} />
                                    All Notifications
                                </h1>
                                <p className="text-base text-gray-500">Stay updated with your latest orders and offers.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="p-6 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                                    <div className="text-base font-semibold text-gray-900 mb-2">Order Delivered</div>
                                    <div className="text-base text-gray-600 leading-relaxed mb-3">Your order containing "Adidas Ultraboost 22" has been delivered successfully.</div>
                                    <div className="text-sm text-gray-400">2 hours ago</div>
                                </div>
                                <div className="p-6 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                                    <div className="text-base font-semibold text-gray-900 mb-2">Price Drop Alert!</div>
                                    <div className="text-base text-gray-600 leading-relaxed mb-3">An item in your wishlist "Sony WH-1000XM4" is now available at a lower price.</div>
                                    <div className="text-sm text-gray-400">1 day ago</div>
                                </div>
                                <div className="p-6 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                                    <div className="text-base font-semibold text-gray-900 mb-2">Offer Alert</div>
                                    <div className="text-base text-gray-600 leading-relaxed mb-3">Use code SAVE20 to get 20% off on your next order. Valid till Dec 31.</div>
                                    <div className="text-sm text-gray-400">3 days ago</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
