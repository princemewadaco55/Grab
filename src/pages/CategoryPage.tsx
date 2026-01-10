import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowUpDown } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useCartAnimation } from '../context/CartAnimationContext';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ToastContainer from '../components/Toast';

export default function CategoryPage() {
    const navigate = useNavigate();
    const { category: categorySlug } = useParams<{ category: string }>();
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('relevance');

    const { addToCart, itemCount } = useCart();
    const { flyToCart } = useCartAnimation();
    const { toasts, addToast, removeToast } = useToast();

    const categoryName = categorySlug
        ? categorySlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        : 'All Products';

    useEffect(() => {
        loadData();
    }, [categorySlug]);

    const loadData = async () => {
        setLoading(true);

        const query = supabase.from('products').select('*');

        // Filter by category if strictly specified (and not 'all')
        if (categorySlug && categorySlug.toLowerCase() !== 'all') {
            // Use ilike for case-insensitive matching (e.g. 'Electronics' matches 'electronics')
            // Important: This assumes the URL slug matches the category name logic.
            // URL slug: 'electronics' -> Database: 'Electronics'
            query.ilike('category', categorySlug);
        }

        const { data } = await query;

        if (data) {
            setProducts(data.map(p => ({
                ...p,
                rating: p.rating || 4 + Math.random(),
                discount: p.discount || 0,
            })));
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data: wl } = await supabase.from('wishlist').select('product_id').eq('user_id', user.id);
            if (wl) setWishlist(wl.map(w => w.product_id));
        }
        setLoading(false);
    };

    const toggleWishlist = async (productId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            addToast('Please login', 'warning');
            return;
        }
        if (wishlist.includes(productId)) {
            await supabase.from('wishlist').delete().eq('product_id', productId).eq('user_id', user.id);
            setWishlist(wishlist.filter(id => id !== productId));
            addToast('Removed from wishlist', 'info');
        } else {
            await supabase.from('wishlist').insert({ product_id: productId, user_id: user.id });
            setWishlist([...wishlist, productId]);
            addToast('Added to wishlist', 'success');
        }
    };

    const handleAddToCart = (e: React.MouseEvent, product: Product) => {
        // Trigger Fly Animation
        const target = e.currentTarget as HTMLElement;
        const card = target.closest('.group');
        const img = card?.querySelector('img');

        if (img) {
            const rect = img.getBoundingClientRect();
            flyToCart(rect, product.image);
        }

        addToCart(product);
        addToast('Added to cart!', 'success');
    };

    const sortedProducts = [...products].sort((a, b) => {
        switch (sortBy) {
            case 'price_low': return a.price - b.price;
            case 'price_high': return b.price - a.price;
            case 'rating': return (b.rating || 0) - (a.rating || 0);
            default: return 0;
        }
    });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            {/* Spacer for fixed header - Matching Home Page Spacing */}
            <div className="h-32 sm:h-36 md:h-40" />

            {/* Page Header Section */}
            <div className="bg-white border-b border-gray-100 shadow-sm relative z-10">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6 font-medium">
                        <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">{categoryName}</span>
                    </nav>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 tracking-tight">{categoryName}</h1>
                            <p className="text-gray-500 text-lg">
                                Found <span className="font-semibold text-gray-900">{sortedProducts.length}</span> items for you
                            </p>
                        </div>

                        {/* Sort Controls */}
                        <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-gray-700 hidden sm:inline-block">Sort by:</span>
                            <div className="relative group">
                                <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-hover:text-primary-600 transition-colors" />
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="pl-11 pr-10 py-3 bg-gray-50 hover:bg-white border border-gray-200 hover:border-primary-300 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-4 focus:ring-primary-500/10 cursor-pointer transition-all min-w-[180px]"
                                >
                                    <option value="relevance">Relevance</option>
                                    <option value="price_low">Price: Low to High</option>
                                    <option value="price_high">Price: High to Low</option>
                                    <option value="rating">Top Rated</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="flex-1 bg-gray-50">
                <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
                    {/* Products */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 min-h-[400px]">
                            <div className="spinner w-10 h-10 border-4" />
                            <p className="text-gray-500 mt-6 font-medium">Finding the best items for you...</p>
                        </div>
                    ) : sortedProducts.length === 0 ? (
                        <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-gray-300">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <span className="text-4xl">🔍</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                            <p className="text-gray-500">Try checking a different category.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
                            {sortedProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    isWishlisted={wishlist.includes(product.id)}
                                    onWishlistToggle={toggleWishlist}
                                    onAddToCart={handleAddToCart}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div >
    );
}
