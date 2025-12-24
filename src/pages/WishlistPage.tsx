import { Trash2, Star } from 'lucide-react';
import Footer from '../components/Footer';
import Header from '../components/Header';
import AccountSidebar from '../components/AccountSidebar';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { supabase } from '../supabase';
import { useEffect, useState } from 'react';
import ToastContainer from '../components/Toast';
import { useNavigate } from 'react-router-dom';

import type { Product } from '../types';

export default function WishlistPage() {
    const { addToast, toasts, removeToast } = useToast();
    const { addToCart } = useCart();
    const [wishlist, setWishlist] = useState<Product[]>([]);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchWishlist = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                navigate('/login');
                return;
            }
            setUser(user);

            const { data } = await supabase
                .from('wishlist')
                .select(`
                    id,
                    product_id,
                    products (*)
                `)
                .eq('user_id', user.id);

            if (data) {
                const normalizedProducts = data.map((item: any) => {
                    const product = item.products as Product;
                    return {
                        ...product,
                        rating: product.rating ?? 4.5,
                        reviews: product.reviews ?? 120,
                        inStock: product.inStock ?? true,
                        discount: product.discount ?? 0,
                        price: Number(product.price),
                        image: product.image || "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80"
                    };
                });
                setWishlist(normalizedProducts as Product[]);
            }
            setLoading(false);
        };
        fetchWishlist();
    }, [navigate]);

    const handleRemoveFromWishlist = async (productId: string) => {
        const { error } = await supabase
            .from('wishlist')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', productId);

        if (!error) {
            setWishlist(prev => prev.filter(p => p.id !== productId));
            addToast("Removed from your wishlist", "info");
        }
    };

    const handleAddToCart = (product: any) => {
        const success = addToCart(product);
        if (success) {
            addToast(`${product.name} added to cart`, "success");
        }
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

            <main className="flex-1 py-8">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Sidebar */}
                        <AccountSidebar user={user} />

                        {/* Wishlist Content */}
                        <div className="flex-1">
                            <div className="bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.08)] rounded overflow-hidden min-h-[400px]">
                                <div className="p-8 border-b border-gray-100">
                                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">My Wishlist</h1>
                                    <p className="text-base text-gray-500">{wishlist.length} items saved for later</p>
                                </div>
                                {wishlist.length > 0 ? (
                                    <div className="divide-y divide-gray-100">
                                        {wishlist.map((product) => (
                                            <div key={product.id} className="p-6 flex gap-6 group relative hover:shadow-md transition-shadow cursor-pointer border-gray-100">
                                                {/* Image */}
                                                <div className="h-28 w-28 flex-shrink-0 relative cursor-pointer flex items-center justify-center p-2 bg-gray-50 rounded" onClick={() => navigate(`/product/${product.id}`)}>
                                                    <img
                                                        src={product.image || undefined}
                                                        alt={product.name}
                                                        className="max-h-full max-w-full object-contain"
                                                    />
                                                </div>

                                                {/* Details */}
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div className="space-y-2">
                                                            <h4
                                                                className="font-semibold text-base text-gray-900 line-clamp-1 group-hover:text-[#2874f0] transition-colors"
                                                                onClick={() => navigate(`/product/${product.id}`)}
                                                            >
                                                                {product.name}
                                                            </h4>
                                                            <div className="flex items-center gap-3">
                                                                <span className="bg-[#388e3c] text-white text-sm font-semibold px-2 py-1 rounded flex items-center gap-1">
                                                                    {product.rating} <Star size={12} fill="currentColor" strokeWidth={0} />
                                                                </span>
                                                                <span className="text-gray-500 text-sm font-medium">({product.reviews?.toLocaleString()} reviews)</span>
                                                            </div>
                                                            <div className="flex items-baseline gap-3 pt-2">
                                                                <span className="text-xl font-bold text-gray-900">₹{product.price.toLocaleString()}</span>
                                                                <span className="text-sm text-gray-400 line-through">₹{(product.price / 0.8).toFixed(0)}</span>
                                                                <span className="text-sm font-semibold text-[#388e3c]">{product.discount}% off</span>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-col gap-3 items-end">
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); handleRemoveFromWishlist(product.id); }}
                                                                className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                                                                title="Remove from wishlist"
                                                            >
                                                                <Trash2 size={20} />
                                                            </button>
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                                                                className="bg-[#ff9f00] hover:bg-[#fb8c00] text-white text-sm font-semibold px-4 py-2 rounded transition-colors shadow-sm"
                                                            >
                                                                Add to Cart
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-16 text-center h-[400px]">
                                        <img
                                            src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/mywishlist-empty_39f7a5.png"
                                            alt="Empty Wishlist"
                                            className="h-32 mb-8"
                                        />
                                        <h4 className="text-xl font-semibold text-gray-900 mb-3">Your wishlist is empty</h4>
                                        <p className="text-gray-500 text-base mb-8">Save items you like by clicking the heart icon</p>
                                    </div>
                                )}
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

