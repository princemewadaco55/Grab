import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowUpDown, Search, Filter, X, Check, Star } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useCartAnimation } from '../context/CartAnimationContext';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ToastContainer from '../components/Toast';

export default function SearchPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const categoryParam = searchParams.get('category');

    // Filter States
    const [selectedCategories, setSelectedCategories] = useState<string[]>(categoryParam ? [categoryParam] : []);
    const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({ min: 0, max: 100000 });
    const [minRating, setMinRating] = useState<number>(0);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('relevance');
    const [debouncedPriceRange, setDebouncedPriceRange] = useState(priceRange);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedPriceRange(priceRange);
        }, 500);
        return () => clearTimeout(timer);
    }, [priceRange]);

    const { addToCart, itemCount } = useCart();
    const { flyToCart } = useCartAnimation();
    const { toasts, addToast, removeToast } = useToast();

    const categories = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports'];

    useEffect(() => {
        if (categoryParam) {
            setSelectedCategories([categoryParam]);
        }
    }, [categoryParam]);

    useEffect(() => {
        loadData();
    }, [query, selectedCategories, minRating, sortBy, debouncedPriceRange]);

    const loadData = async () => {
        setLoading(true);
        try {
            let queryBuilder = supabase.from('products').select('*');

            // Text Search
            if (query) {
                queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%`);
            }

            // Category Filter
            if (selectedCategories.length > 0) {
                // Assuming 'category' column exists and stores string like 'Electronics'
                // Using .in() for multiple categories
                queryBuilder = queryBuilder.in('category', selectedCategories);
            }

            // Price Filter
            if (debouncedPriceRange.min > 0) queryBuilder = queryBuilder.gte('price', debouncedPriceRange.min);
            if (debouncedPriceRange.max < 100000) queryBuilder = queryBuilder.lte('price', debouncedPriceRange.max);

            // Rating Filter
            if (minRating > 0) {
                queryBuilder = queryBuilder.gte('rating', minRating);
            }

            const { data, error } = await queryBuilder;

            if (error) throw error;

            let resultProducts = data || [];

            // Client-side Sort (if not handled by DB strictly) or DB sort
            // Using JS sort for simplicity on mixed fields
            if (sortBy === 'price_low') resultProducts.sort((a, b) => a.price - b.price);
            if (sortBy === 'price_high') resultProducts.sort((a, b) => b.price - a.price);
            if (sortBy === 'rating') resultProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));

            setProducts(resultProducts.map(p => ({
                ...p,
                rating: p.rating || 4 + Math.random() * 1, // Fallback if rating missing
                reviews: p.reviews || Math.floor(Math.random() * 50) + 10
            } as Product)));

            // Fetch Wishlist
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: wl } = await supabase.from('wishlist').select('product_id').eq('user_id', user.id);
                if (wl) setWishlist(wl.map(w => w.product_id));
            }
        } catch (error) {
            console.error('Search error:', error);
            addToast('Failed to search products', 'error');
        } finally {
            setLoading(false);
        }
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

    const handleCategoryChange = (category: string) => {
        if (selectedCategories.includes(category)) {
            setSelectedCategories(selectedCategories.filter(c => c !== category));
        } else {
            setSelectedCategories([...selectedCategories, category]);
        }
    };

    const clearFilters = () => {
        setSelectedCategories([]);
        setPriceRange({ min: 0, max: 100000 });
        setMinRating(0);
        setSortBy('relevance');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-32 sm:h-36 md:h-40" />

            {/* Mobile Filter Drawer */}
            {mobileFiltersOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)} />
                    <div className="relative w-[300px] max-w-full bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                            <button onClick={() => setMobileFiltersOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4">
                            <Filters
                                categories={categories}
                                selectedCategories={selectedCategories}
                                onCategoryChange={handleCategoryChange}
                                priceRange={priceRange}
                                setPriceRange={setPriceRange}
                                minRating={minRating}
                                setMinRating={setMinRating}
                            />
                        </div>
                        <div className="p-4 border-t border-gray-100 bg-gray-50 sticky bottom-0">
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={clearFilters} className="px-4 py-3 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50">
                                    Clear All
                                </button>
                                <button onClick={() => { loadData(); setMobileFiltersOpen(false); }} className="px-4 py-3 text-sm font-bold text-white bg-primary-600 rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-500/20">
                                    Apply Result
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white border-b border-gray-100 shadow-sm relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4 font-medium">
                        <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">Search Results</span>
                    </nav>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                                "{query}"
                            </h1>
                            <p className="text-gray-500 mt-1">
                                Found <span className="font-semibold text-gray-900">{products.length}</span> results
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setMobileFiltersOpen(true)}
                                className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50"
                            >
                                <Filter className="w-4 h-4" />
                                Filters
                            </button>

                            <div className="relative group">
                                <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-hover:text-primary-600 transition-colors" />
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="pl-10 pr-10 py-2.5 bg-white hover:bg-gray-50 border border-gray-200 hover:border-primary-300 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-4 focus:ring-primary-500/10 cursor-pointer transition-all min-w-[180px]"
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

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex gap-8 lg:gap-10">
                    {/* Desktop Sidebar */}
                    <aside className="hidden lg:block w-72 flex-shrink-0">
                        <div className="sticky top-40 space-y-8">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                        <div className="bg-primary-600 p-1.5 rounded-lg">
                                            <Filter className="w-4 h-4 text-white" />
                                        </div>
                                        Grab Filters
                                    </h3>
                                    <button onClick={clearFilters} className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline">
                                        Clear All
                                    </button>
                                </div>
                                <Filters
                                    categories={categories}
                                    selectedCategories={selectedCategories}
                                    onCategoryChange={handleCategoryChange}
                                    priceRange={priceRange}
                                    setPriceRange={setPriceRange}
                                    minRating={minRating}
                                    setMinRating={setMinRating}
                                />
                                <button
                                    onClick={() => loadData()}
                                    className="w-full mt-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-500/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </aside>

                    {/* Product Grid */}
                    <div className="flex-1 min-w-0">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-32">
                                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-gray-500 font-medium">Searching products...</p>
                            </div>
                        ) : products.length === 0 ? (
                            <div className="bg-white rounded-3xl p-16 text-center border border-dashed border-gray-300">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Search className="w-10 h-10 text-gray-300" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No matching products</h3>
                                <p className="text-gray-500 max-w-sm mx-auto mb-8">
                                    We couldn't find any products matching your filters. Try clearing some filters or searching for something else.
                                </p>
                                <button onClick={clearFilters} className="px-6 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors">
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                                {products.map((product) => (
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
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}

// Sub-component for Filters to reuse in Mobile/Desktop
function Filters({
    categories, selectedCategories, onCategoryChange,
    priceRange, setPriceRange, minRating, setMinRating
}: any) {
    return (
        <div className="space-y-8">
            {/* Categories */}
            <div>
                <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Categories</h4>
                <div className="space-y-2.5">
                    {categories.map((cat: string) => (
                        <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${selectedCategories.includes(cat) ? 'bg-primary-600 border-primary-600' : 'border-gray-300 bg-white group-hover:border-primary-400'}`}>
                                {selectedCategories.includes(cat) && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                            </div>
                            <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedCategories.includes(cat)}
                                onChange={() => onCategoryChange(cat)}
                            />
                            <span className={`text-sm ${selectedCategories.includes(cat) ? 'font-semibold text-primary-700' : 'text-gray-600 group-hover:text-gray-900'}`}>
                                {cat}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* Price Range */}
            <div>
                <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Price Range</h4>
                <div className="space-y-4">
                    <div className="flex gap-4 items-center">
                        <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                            <input
                                type="number"
                                value={priceRange.min}
                                onChange={(e) => setPriceRange({ ...priceRange, min: Number(e.target.value) })}
                                className="w-full pl-6 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-500"
                                placeholder="Min"
                            />
                        </div>
                        <span className="text-gray-400">-</span>
                        <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                            <input
                                type="number"
                                value={priceRange.max}
                                onChange={(e) => setPriceRange({ ...priceRange, max: Number(e.target.value) })}
                                className="w-full pl-6 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-500"
                                placeholder="Max"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* Rating */}
            <div>
                <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Rating</h4>
                <div className="space-y-2">
                    {[4, 3, 2].map((stars) => (
                        <label key={stars} className="flex items-center gap-3 cursor-pointer group">
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${minRating === stars ? 'border-primary-600' : 'border-gray-300 group-hover:border-primary-400'}`}>
                                {minRating === stars && <div className="w-2.5 h-2.5 bg-primary-600 rounded-full" />}
                            </div>
                            <input
                                type="radio"
                                name="rating"
                                className="hidden"
                                checked={minRating === stars}
                                onChange={() => setMinRating(stars)}
                            />
                            <div className="flex items-center gap-1">
                                <div className="flex text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-4 h-4 ${i < stars ? 'fill-current' : 'text-gray-200'}`} />
                                    ))}
                                </div>
                                <span className="text-sm text-gray-500 group-hover:text-gray-900">& Up</span>
                            </div>
                        </label>
                    ))}
                    <label className="flex items-center gap-3 cursor-pointer group mt-2">
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${minRating === 0 ? 'border-primary-600' : 'border-gray-300 group-hover:border-primary-400'}`}>
                            {minRating === 0 && <div className="w-2.5 h-2.5 bg-primary-600 rounded-full" />}
                        </div>
                        <input
                            type="radio"
                            name="rating"
                            className="hidden"
                            checked={minRating === 0}
                            onChange={() => setMinRating(0)}
                        />
                        <span className="text-sm text-gray-600 group-hover:text-gray-900 font-medium">Any Rating</span>
                    </label>
                </div>
            </div>
        </div>
    );
}
