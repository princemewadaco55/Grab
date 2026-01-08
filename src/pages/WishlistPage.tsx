import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, Loader2, Star, ArrowRight } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

interface WishlistItem {
    id: string;
    product: Product;
    items?: any[];
}

export default function WishlistPage() {
    const navigate = useNavigate();
    const [items, setItems] = useState<WishlistItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToCart, itemCount } = useCart();
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadWishlist();
    }, []);

    const loadWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data } = await supabase
            .from('wishlist')
            .select('id, product_id')
            .eq('user_id', user.id);

        if (data && data.length > 0) {
            const productIds = data.map(w => w.product_id);
            const { data: productsData } = await supabase
                .from('products')
                .select('*')
                .in('id', productIds);

            if (productsData) {
                const productMap = new Map(productsData.map(p => [p.id, p]));
                setItems(data.map(item => ({
                    id: item.id,
                    product: productMap.get(item.product_id) as Product,
                })).filter(item => item.product));
            }
        }
        setLoading(false);
    };

    const handleRemove = async (wishlistId: string) => {
        await supabase.from('wishlist').delete().eq('id', wishlistId);
        setItems(items.filter(item => item.id !== wishlistId));
        addToast('Removed from wishlist', 'info');
    };

    const handleAddToCart = (product: Product) => {
        addToCart(product);
        addToast('Added to cart!', 'success');
        navigate('/checkout');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-24 md:h-32" />

            <main className="flex-1 py-8 md:py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Wishlist</h1>
                            <p className="text-gray-500 mt-1">{items.length} items saved for later</p>
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center max-w-2xl mx-auto">
                            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Heart className="w-10 h-10 text-rose-500 fill-current" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
                            <p className="text-gray-500 mb-8 max-w-sm mx-auto">Looks like you haven't saved any items yet. Start exploring and save your favorites!</p>
                            <Link to="/" className="inline-flex items-center gap-2 px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary-600/20">
                                Explore Products <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {items.map(({ id, product }) => (
                                <div key={id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary-900/5 transition-all duration-300 group flex flex-col">
                                    <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl bg-gray-100">
                                        <Link to={`/product/${product.id}`}>
                                            <img
                                                src={product.image || 'https://via.placeholder.com/400'}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        </Link>
                                        <button
                                            onClick={() => handleRemove(id)}
                                            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full text-rose-500 hover:bg-rose-50 transition-colors shadow-sm opacity-0 group-hover:opacity-100"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        {product.discount !== undefined && product.discount > 0 && (
                                            <div className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-lg shadow-sm">
                                                {product.discount}% OFF
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 flex flex-col flex-1">
                                        <div className="mb-1 flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                            <span className="text-xs font-medium text-gray-600">4.5</span>
                                            <span className="text-xs text-gray-400">• 1.2k sold</span>
                                        </div>

                                        <Link to={`/product/${product.id}`} className="block mb-2">
                                            <h3 className="font-bold text-gray-900 line-clamp-1 hover:text-primary-600 transition-colors">
                                                {product.name}
                                            </h3>
                                            <p className="text-sm text-gray-500 line-clamp-1">{product.description}</p>
                                        </Link>

                                        <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                                            <div>
                                                <p className="text-lg font-bold text-gray-900">
                                                    ₹{product.price.toLocaleString('en-IN')}
                                                </p>
                                                {product.original_price && (
                                                    <p className="text-xs text-gray-400 line-through">
                                                        ₹{product.original_price?.toLocaleString('en-IN')}
                                                    </p>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => handleAddToCart(product)}
                                                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors flex items-center gap-2"
                                            >
                                                <ShoppingCart className="w-4 h-4" />
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
