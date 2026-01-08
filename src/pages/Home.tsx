import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Truck, Shield, Zap, RotateCcw, ChevronRight, Sparkles } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ToastContainer from '../components/Toast';

export default function Home() {
    const navigate = useNavigate();
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    const { addToCart, itemCount } = useCart();
    const { toasts, addToast, removeToast } = useToast();

    const categories = [
        { name: 'Electronics', emoji: '📱', desc: 'Phones & Laptops' },
        { name: 'Fashion', emoji: '👕', desc: 'Clothing & Style' },
        { name: 'Home', emoji: '🏠', desc: 'Furniture & Decor' },
        { name: 'Beauty', emoji: '✨', desc: 'Skincare & Makeup' },
        { name: 'Sports', emoji: '⚽', desc: 'Fitness & Outdoors' },
        { name: 'Books', emoji: '📚', desc: 'Read & Learn' },
    ];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const { data } = await supabase.from('products').select('*').limit(8);
        if (data) {
            setProducts(data.map(p => ({
                ...p,
                rating: p.rating || 4 + Math.random(),
                discount: p.discount || (Math.random() > 0.7 ? Math.floor(Math.random() * 30) + 10 : 0),
            })));
        }
        await loadWishlist();
        setLoading(false);
    };

    const loadWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data } = await supabase.from('wishlist').select('product_id').eq('user_id', user.id);
            if (data) setWishlist(data.map(w => w.product_id));
        }
    };

    const toggleWishlist = async (productId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            addToast('Please login to save items', 'warning');
            return;
        }
        if (wishlist.includes(productId)) {
            await supabase.from('wishlist').delete().eq('product_id', productId).eq('user_id', user.id);
            setWishlist(wishlist.filter(id => id !== productId));
            addToast('Removed from wishlist', 'info');
        } else {
            await supabase.from('wishlist').insert({ product_id: productId, user_id: user.id });
            setWishlist([...wishlist, productId]);
            addToast('Added to wishlist!', 'success');
        }
    };

    const handleAddToCart = (product: Product) => {
        addToCart(product);
        addToast('Added to cart!', 'success');
        navigate('/cart');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header cartItemCount={itemCount} />

            {/* Spacer for fixed header */}
            <div className="h-32 sm:h-36 md:h-40" />

            <main className="flex-1">
                {/* Hero Section - Striking & Vibrant */}
                <section className="relative overflow-hidden bg-white">
                    {/* Vibrant Background Accents */}
                    <div className="absolute top-0 right-0 w-[45rem] h-[45rem] bg-violet-600/10 rounded-full blur-[100px] -translate-y-1/4 translate-x-1/4" />
                    <div className="absolute bottom-0 left-0 w-[45rem] h-[45rem] bg-fuchsia-600/10 rounded-full blur-[100px] translate-y-1/4 -translate-x-1/4" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 contrast-125 mix-blend-overlay" />

                    <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20 lg:py-28">
                        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                            {/* Left Content */}
                            <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-10">
                                {/* Badge */}
                                <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-slate-900 border border-slate-800 shadow-xl shadow-slate-900/10 hover:shadow-slate-900/20 transition-all cursor-default group">
                                    <span className="flex h-2.5 w-2.5 relative">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-violet-500"></span>
                                    </span>
                                    <span className="text-white text-sm font-bold tracking-wide uppercase">New Colors Dropped</span>
                                </div>

                                {/* Headline */}
                                <div className="space-y-6">
                                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
                                        Experience <br className="hidden lg:block" />
                                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600">The Extraordinary.</span>
                                    </h1>
                                    <p className="text-lg sm:text-xl text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                                        Elevate your everyday with products designed to stand out. Bold style meets premium quality.
                                    </p>
                                </div>

                                {/* CTAs */}
                                <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-4 pt-2">
                                    <Link
                                        to="/category/all"
                                        className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 text-white font-bold text-lg rounded-full overflow-hidden transition-all hover:translate-y-[-2px] hover:shadow-2xl hover:shadow-violet-900/20 active:scale-95"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        <span className="relative z-10 flex items-center gap-3">
                                            Start Shopping
                                            <ArrowRight className="w-5 h-5" />
                                        </span>
                                    </Link>
                                    <Link
                                        to="/search?q=deals"
                                        className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-900 font-bold text-lg rounded-full border-2 border-slate-100 hover:border-violet-200 hover:text-violet-700 hover:bg-violet-50/50 transition-all shadow-sm hover:shadow-md active:scale-95"
                                    >
                                        Explore Deals
                                    </Link>
                                </div>

                                {/* Stats/Trust */}
                                <div className="pt-8 flex items-center gap-10 text-slate-400 border-t border-slate-100 w-full justify-center lg:justify-start">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-3xl font-black text-slate-900">50k+</span>
                                        <span className="text-xs uppercase tracking-wider font-bold text-violet-600">Products</span>
                                    </div>
                                    <div className="w-px h-10 bg-slate-200" />
                                    <div className="flex flex-col gap-1">
                                        <span className="text-3xl font-black text-slate-900">24/7</span>
                                        <span className="text-xs uppercase tracking-wider font-bold text-fuchsia-600">Support</span>
                                    </div>
                                    <div className="w-px h-10 bg-slate-200" />
                                    <div className="flex flex-col gap-1">
                                        <span className="text-3xl font-black text-slate-900">99%</span>
                                        <span className="text-xs uppercase tracking-wider font-bold text-indigo-600">Satisfaction</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Content - Visual Element */}
                            <div className="relative hidden lg:block perspective-1000">
                                {/* Floating Cards Grid */}
                                <div className="relative z-10 grid grid-cols-2 gap-6 p-6 bg-white/40 backdrop-blur-xl rounded-[2.5rem] border border-white/60 rotate-y-12 rotate-x-6 transform transition-transform hover:rotate-0 duration-700 ease-out shadow-2xl ring-1 ring-slate-900/5">
                                    {/* Main Card */}
                                    <div className="col-span-2 bg-gradient-to-br from-white to-violet-50 rounded-3xl p-8 border border-white shadow-xl shadow-violet-100/50 relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-gradient-to-r from-violet-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                        <div className="flex items-start justify-between mb-8 relative z-10">
                                            <div className="p-3.5 bg-white rounded-2xl shadow-sm border border-violet-100">
                                                <Zap className="w-8 h-8 text-violet-500 fill-violet-500" />
                                            </div>
                                            <span className="px-4 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-full uppercase tracking-wide">Live Sale</span>
                                        </div>

                                        <div className="relative z-10">
                                            <h3 className="text-2xl font-bold text-slate-900 mb-2">Summer Collection</h3>
                                            <p className="text-slate-500 text-sm mb-6">Up to 60% off on premium brands.</p>
                                            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                                <div className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 w-3/4 h-full rounded-full" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Small Card 1 */}
                                    <div className="bg-white rounded-3xl p-6 border border-white shadow-xl shadow-indigo-100/50 flex flex-col items-center justify-center text-center group hover:-translate-y-1 transition-all duration-300">
                                        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <Truck className="w-7 h-7" />
                                        </div>
                                        <h4 className="text-slate-900 font-bold mb-1">Fast Delivery</h4>
                                        <p className="text-slate-500 text-xs font-medium">Within 24 hours</p>
                                    </div>

                                    {/* Small Card 2 */}
                                    <div className="bg-white rounded-3xl p-6 border border-white shadow-xl shadow-fuchsia-100/50 flex flex-col items-center justify-center text-center group hover:-translate-y-1 transition-all duration-300">
                                        <div className="w-14 h-14 bg-fuchsia-50 text-fuchsia-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <Shield className="w-7 h-7" />
                                        </div>
                                        <h4 className="text-slate-900 font-bold mb-1">Secure</h4>
                                        <p className="text-slate-500 text-xs font-medium">100% Protected</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Trust Badges */}
                <section className="py-8 bg-white border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        <div className="grid grid-cols-3 gap-6 lg:gap-12">
                            {[
                                { icon: Truck, title: 'Free Delivery', desc: 'On orders over ₹499' },
                                { icon: Shield, title: 'Secure Payment', desc: '100% Protected' },
                                { icon: RotateCcw, title: 'Easy Returns', desc: '7-Day Policy' },
                            ].map((f) => (
                                <div key={f.title} className="flex items-center gap-4">
                                    <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                                        <f.icon className="w-6 h-6 lg:w-7 lg:h-7 text-primary-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm lg:text-base">{f.title}</h3>
                                        <p className="text-xs lg:text-sm text-gray-500 mt-0.5">{f.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Categories */}
                <section className="py-16 lg:py-20 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        {/* Section Header - Proper alignment */}
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
                            <div>
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Shop by Category</h2>
                                <p className="text-gray-500 mt-2">Find exactly what you're looking for</p>
                            </div>
                            <Link to="/category/all" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
                                View All <ChevronRight className="w-5 h-5" />
                            </Link>
                        </div>

                        {/* Category Grid - Better spacing */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6">
                            {categories.map((cat) => (
                                <Link
                                    key={cat.name}
                                    to={`/category/${cat.name.toLowerCase()}`}
                                    className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all border border-gray-100 hover:border-primary-200 text-center"
                                >
                                    <div className="w-14 h-14 lg:w-16 lg:h-16 mx-auto rounded-xl bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center text-3xl lg:text-4xl group-hover:scale-110 transition-transform mb-4">
                                        {cat.emoji}
                                    </div>
                                    <h3 className="font-semibold text-gray-900 text-sm lg:text-base">{cat.name}</h3>
                                    <p className="text-xs lg:text-sm text-gray-500 mt-1">{cat.desc}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Featured Products */}
                <section className="py-16 lg:py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        {/* Section Header */}
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-5 h-5 text-accent-500" />
                                    <span className="text-sm font-semibold text-accent-600 uppercase tracking-wide">Handpicked for you</span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Featured Products</h2>
                            </div>
                            <Link to="/category/all" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
                                View All <ChevronRight className="w-5 h-5" />
                            </Link>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <div className="spinner" />
                                <p className="text-gray-500 mt-4">Loading products...</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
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
                </section>

                {/* CTA */}
                <section className="py-16 lg:py-20 bg-gray-900">
                    <div className="max-w-3xl mx-auto px-6 sm:px-8 text-center">
                        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Start Shopping?</h2>
                        <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
                            Create an account to track orders, save your wishlist, and get exclusive deals.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link
                                to="/signup"
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-bold rounded-xl hover:opacity-90 shadow-lg"
                            >
                                Create Free Account
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link
                                to="/login"
                                className="inline-flex items-center justify-center px-8 py-4 text-white font-semibold rounded-xl border border-white/20 hover:bg-white/10"
                            >
                                Sign In
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
