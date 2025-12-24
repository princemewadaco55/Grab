import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';
import ToastContainer from '../components/Toast';

interface AccountGenericPageProps {
    title: string;
}

export default function AccountGenericPage({ title }: AccountGenericPageProps) {
    const { toasts, removeToast } = useToast();
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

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

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#2874f0] border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />
            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <main className="flex-1 py-8">
                <div className="mx-auto max-w-[1200px] px-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        {/* Sidebar */}
                        <AccountSidebar user={user} />

                        {/* Content */}
                        <div className="flex-1">
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded-[2px] p-6 min-h-[400px]">
                                <h3 className="text-[18px] font-medium text-gray-900 mb-6">{title}</h3>

                                <div className="flex flex-col items-center justify-center h-[300px] text-center opacity-60">
                                    <img
                                        src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/error-no-search-results_2353c5.png"
                                        alt="Coming Soon"
                                        className="h-32 mb-4"
                                    />
                                    <p className="text-[16px] font-medium text-gray-900">Coming Soon</p>
                                    <p className="text-[14px] text-gray-500 mt-2">We are working on this feature.</p>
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
