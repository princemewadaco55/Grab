import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { Star } from 'lucide-react';

export default function ReviewsPage() {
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
                            <h1 className="text-xl font-semibold text-gray-900 mb-8">My Reviews & Ratings</h1>

                            <div className="border-b border-gray-100 pb-8 mb-8">
                                <div className="flex gap-6">
                                    <div className="h-20 w-20 bg-gray-100 flex items-center justify-center p-3 rounded">
                                        <img src="https://rukminim1.flixcart.com/image/612/612/l5h2xe80/shoe/7/2/h/6-snd-300-black-6-adidas-core-black-ftwr-white-grey-six-original-imagg4gf27x6jghj.jpeg?q=70" className="max-h-full max-w-full" alt="Product" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-base text-gray-900 font-semibold mb-3">Adidas Ultraboost 22</div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="bg-[#388e3c] text-white text-sm px-2 py-1 rounded flex items-center gap-1 font-bold w-fit">4 <Star size={12} fill="white" /></div>
                                            <span className="text-gray-900 text-base font-semibold">Wonderful Product!</span>
                                        </div>
                                        <p className="text-gray-600 text-base leading-relaxed">Really comfortable shoes for running. The cushioning is great and provides excellent support.</p>
                                        <p className="text-gray-400 text-sm mt-3">Reviewed on Dec 15, 2024</p>
                                    </div>
                                </div>
                            </div>

                            <div className="border-b border-gray-100 pb-8 mb-8">
                                <div className="flex gap-6">
                                    <div className="h-20 w-20 bg-gray-100 flex items-center justify-center p-3 rounded">
                                        <img src="https://rukminim1.flixcart.com/image/416/416/xif0q/headphone/c/0/f/wh-1000xm5-sony-original-imaghxhvdwzv4bnj.jpeg?q=70" className="max-h-full max-w-full" alt="Product" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-base text-gray-900 font-semibold mb-3">Sony WH-1000XM5</div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="bg-[#388e3c] text-white text-sm px-2 py-1 rounded flex items-center gap-1 font-bold w-fit">5 <Star size={12} fill="white" /></div>
                                            <span className="text-gray-900 text-base font-semibold">Best headphones ever!</span>
                                        </div>
                                        <p className="text-gray-600 text-base leading-relaxed">Amazing noise cancellation and sound quality. Battery life is incredible too.</p>
                                        <p className="text-gray-400 text-sm mt-3">Reviewed on Dec 10, 2024</p>
                                    </div>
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
