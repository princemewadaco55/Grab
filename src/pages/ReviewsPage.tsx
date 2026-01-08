import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { supabase } from '../supabase';
import { Star } from 'lucide-react';

export default function ReviewsPage() {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { navigate('/login'); return; }
            setUser(user);

            const { data: reviewsData } = await supabase
                .from('product_reviews')
                .select('*, products(name, image)')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (reviewsData) setReviews(reviewsData);
            setLoading(false);
        };
        fetchData();
    }, [navigate]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-[#f1f3f6]">
            <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f1f3f6] flex flex-col">
            <Header cartItemCount={0} />
            <div className="h-[72px]" />

            <main className="flex-1 py-10">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <AccountSidebar user={user} />
                        <div className="flex-1 bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded min-h-[500px] p-8">
                            <h1 className="text-xl font-semibold text-gray-900 mb-8">My Reviews & Ratings</h1>

                            {reviews.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Star size={36} className="text-gray-200" />
                                    </div>
                                    <p className="text-gray-500 font-medium">You haven't reviewed any products yet.</p>
                                    <Link to="/" className="text-primary-600 font-semibold mt-4 inline-block hover:underline">Start Shopping</Link>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="border-b border-gray-100 pb-8 last:border-0 last:pb-0">
                                            <Link to={`/product/${review.product_id}`} className="flex gap-6 group">
                                                <div className="h-20 w-20 bg-gray-50 flex items-center justify-center p-3 rounded group-hover:scale-105 transition-transform">
                                                    <img
                                                        src={review.products?.image || 'https://via.placeholder.com/80'}
                                                        className="max-h-full max-w-full object-contain"
                                                        alt={review.products?.name}
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-base text-gray-900 font-semibold mb-3 group-hover:text-primary-600 transition-colors">
                                                        {review.products?.name}
                                                    </div>
                                                    <div className="flex items-center gap-3 mb-3">
                                                        <div className="bg-[#388e3c] text-white text-sm px-2 py-1 rounded flex items-center gap-1 font-bold w-fit">
                                                            {review.rating} <Star size={12} fill="white" />
                                                        </div>
                                                        <span className="text-gray-900 text-base font-semibold">{review.title}</span>
                                                    </div>
                                                    <p className="text-gray-600 text-base leading-relaxed">{review.comment}</p>
                                                    <p className="text-gray-400 text-sm mt-3">
                                                        Reviewed on {new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </p>
                                                </div>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
