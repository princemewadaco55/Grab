import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Shield, RotateCcw, ChevronRight, Sparkles, Clock, Star, Mail } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useCartAnimation } from '../context/CartAnimationContext';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ProductQuickView from '../components/ProductQuickView';
import ToastContainer from '../components/Toast';




// Hero Carousel Data
const HERO_PRODUCTS = [
    {
        id: 1,
        name: "MacBook Pro M3",
        desc: "Mind-blowing. Head-turning.",
        price: "₹1,69,900",
        rating: "4.9",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=1000",
        badge: "NEW ARRIVAL",
        color: "from-blue-500/10 to-purple-500/10"
    },
    {
        id: 2,
        name: "Sony WH-1000XM5",
        desc: "Industry-leading Noise Canceling",
        price: "₹26,990",
        rating: "4.8",
        image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=1000",
        badge: "BEST SELLER",
        color: "from-orange-500/10 to-red-500/10"
    },
    {
        id: 3,
        name: "Apple Watch Ultra 2",
        desc: "Next level adventure.",
        price: "₹89,900",
        rating: "4.9",
        image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=1000",
        badge: "TRENDING",
        color: "from-green-500/10 to-emerald-500/10"
    },
    {
        id: 4,
        name: "Nike Air Jordan 1",
        desc: "Legendary style, premium comfort.",
        price: "₹16,995",
        rating: "4.7",
        image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=1000",
        badge: "LIMITED",
        color: "from-red-500/10 to-pink-500/10"
    }
];

export default function Home() {
    const [electronics, setElectronics] = useState<Product[]>([]);
    const [fashion, setFashion] = useState<Product[]>([]);
    const [homeProducts, setHomeProducts] = useState<Product[]>([]);
    const [beautyProducts, setBeautyProducts] = useState<Product[]>([]);
    const [generalProducts, setGeneralProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [currentProductIndex, setCurrentProductIndex] = useState(0);
    const [heroProducts, setHeroProducts] = useState(HERO_PRODUCTS);

    // Fetch Real Hero Products
    useEffect(() => {
        const fetchHeroData = async () => {
            const { data } = await supabase
                .from('products')
                .select('*')
                .limit(4);

            if (data && data.length > 0) {
                const mergedProducts = data.slice(0, 4).map((p, i) => {
                    const template = HERO_PRODUCTS[i % HERO_PRODUCTS.length];

                    return {
                        ...template,
                        id: p.id,
                        name: p.name,
                        desc: p.description ? p.description.substring(0, 40) + '...' : template.desc,
                        price: `₹${p.price.toLocaleString('en-IN')}`,
                        image: p.image || template.image,
                        rating: p.rating ? p.rating.toFixed(1) : template.rating
                    };
                });
                setHeroProducts(mergedProducts as any);
            }
        };
        fetchHeroData();
    }, []);

    // Carousel Logic
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentProductIndex((prev) => (prev + 1) % heroProducts.length);
        }, 8000); // Change every 8 seconds

        return () => clearInterval(interval);
    }, [heroProducts.length]);

    // const product = HERO_PRODUCTS[currentProductIndex]; // Removed single product reference

    const { addToCart, itemCount } = useCart();
    const { flyToCart } = useCartAnimation();
    const { toasts, addToast, removeToast } = useToast();

    // Flash Sale Timer Logic
    const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            const midnight = new Date();
            midnight.setHours(24, 0, 0, 0);
            const diff = midnight.getTime() - now.getTime();

            if (diff > 0) {
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((diff / 1000 / 60) % 60);
                const seconds = Math.floor((diff / 1000) % 60);
                setTimeLeft({ hours, minutes, seconds });
            } else {
                setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
            }
        };

        calculateTimeLeft(); // Initial call
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, []);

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
        setLoading(true);
        // Fetch Electronics (Case insensitive)
        const { data: elecData } = await supabase
            .from('products')
            .select('*')
            .ilike('category', 'electronics')
            .limit(4);

        // Fetch Fashion
        const { data: fashData } = await supabase
            .from('products')
            .select('*')
            .ilike('category', 'fashion')
            .limit(4);

        // Fetch Home
        const { data: homeData } = await supabase
            .from('products')
            .select('*')
            .ilike('category', 'home')
            .limit(4);

        // Fetch Beauty
        const { data: beautyData } = await supabase
            .from('products')
            .select('*')
            .ilike('category', 'beauty')
            .limit(4);

        // Fallback
        let genProducts: Product[] = [];
        if ((!elecData?.length) && (!fashData?.length)) {
            const { data: anyData } = await supabase
                .from('products')
                .select('*')
                .limit(8);
            if (anyData) genProducts = anyData;
        }

        if (elecData) setElectronics(elecData.map(mapProduct));
        if (fashData) setFashion(fashData.map(mapProduct));
        if (homeData) setHomeProducts(homeData.map(mapProduct));
        if (beautyData) setBeautyProducts(beautyData.map(mapProduct));
        if (genProducts.length > 0) setGeneralProducts(genProducts.map(mapProduct));

        // Get User
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
            const { data } = await supabase.from('wishlist').select('product_id').eq('user_id', user.id);
            if (data) setWishlist(data.map(w => w.product_id));
        }
        setLoading(false);
    };

    const mapProduct = (p: any) => ({
        ...p,
        rating: p.rating || 4.5,
        discount: p.discount || 0,
    });

    // Helper for seeding
    const handleSeedData = async () => {
        setIsSeeding(true);
        try {
            const { seedProducts } = await import('../services/productSeeder');
            await seedProducts();
            addToast('Products seeded successfully!', 'success');
            await loadData();
        } catch (error) {
            console.error(error);
            addToast('Failed to seed products', 'error');
        } finally {
            setIsSeeding(false);
        }
    };

    const handleAddToCart = (e: React.MouseEvent, product: Product) => {
        // Trigger Fly Animation
        const target = e.currentTarget as HTMLElement;
        // Find the image element. Assuming it's the product image in the card.
        // Since we are separated, simpler is to just use the button rect or find closest image.
        // Let's use the button center as start, or try to find the image in the card.
        const card = target.closest('.group');
        const img = card?.querySelector('img');

        if (img) {
            const rect = img.getBoundingClientRect();
            flyToCart(rect, product.image || '');
        }

        addToCart(product);
        addToast('Added to cart!', 'success');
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

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header cartItemCount={itemCount} />

            {/* Spacer for fixed header */}
            {/* Spacer for fixed header */}
            {/* Spacer for fixed header */}
            <div style={{ height: '64px' }} />

            <main className="flex-1">
                {/* Hero Section - Split Layout */}
                <section
                    className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-hidden"
                    onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setMousePosition({
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top
                        });
                    }}
                >
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            {/* Left: Text Content */}
                            <div className="text-left">
                                {/* Badge */}
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full mb-6">
                                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
                                    <span className="text-sm font-bold text-blue-800">New Arrivals Daily</span>
                                </div>

                                {/* Main Heading */}
                                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 mb-6 leading-tight">
                                    Discover Your
                                    <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                                        Perfect Product
                                    </span>
                                </h1>

                                {/* Subheading */}
                                <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-xl">
                                    Shop from thousands of products with the best prices. Fast delivery, easy returns, and 24/7 support.
                                </p>

                                {/* CTA Buttons */}
                                <div className="flex flex-col sm:flex-row gap-4 mb-12">
                                    <Link
                                        to="/category/all"
                                        className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                                    >
                                        Start Shopping
                                    </Link>
                                    <Link
                                        to="/search?q=deals"
                                        className="px-8 py-4 bg-white hover:bg-gray-50 text-blue-600 font-bold rounded-xl border-2 border-blue-600 hover:border-blue-700 transform hover:-translate-y-1 transition-all"
                                    >
                                        View Deals
                                    </Link>
                                </div>

                                {/* Trust Stats */}
                                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200 max-w-md">
                                    <div>
                                        <div className="text-3xl font-black text-gray-900">10K+</div>
                                        <div className="text-sm text-gray-600">Products</div>
                                    </div>
                                    <div>
                                        <div className="text-3xl font-black text-gray-900">50K+</div>
                                        <div className="text-sm text-gray-600">Customers</div>
                                    </div>
                                    <div>
                                        <div className="text-3xl font-black text-gray-900">4.8⭐</div>
                                        <div className="text-sm text-gray-600">Rating</div>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Interactive Glass Panels Animation */}
                            <div className="hidden lg:flex items-center justify-center relative h-[500px]">
                                <div className="relative w-full h-full perspective-1000">
                                    {/* Abstract Background Shapes */}
                                    <div
                                        className="absolute top-10 right-10 w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"
                                        style={{ transform: `translate(${mousePosition.x * 0.05}px, ${mousePosition.y * 0.05}px)` }}
                                    ></div>
                                    <div
                                        className="absolute bottom-10 left-10 w-64 h-64 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"
                                        style={{ transform: `translate(${mousePosition.x * -0.05}px, ${mousePosition.y * -0.05}px)` }}
                                    ></div>

                                    {/* Main Glass Card -> Custom Glass Product Design */}
                                    <div
                                        className="absolute top-1/2 left-1/2 w-80 h-[420px] bg-white/30 backdrop-blur-2xl border border-white/40 rounded-[2rem] shadow-2xl transition-all duration-200 ease-out flex flex-col overflow-hidden"
                                        style={{
                                            transform: `translate(-50%, -50%) rotateY(${(mousePosition.x - (typeof window !== 'undefined' ? window.innerWidth / 2 : 600)) / 60}deg) rotateX(${-(mousePosition.y - (typeof window !== 'undefined' ? window.innerHeight / 2 : 400)) / 60}deg)`,
                                            zIndex: 20
                                        }}
                                    >
                                        {heroProducts.map((product, index) => {
                                            const isActive = index === currentProductIndex;
                                            return (
                                                <div
                                                    key={product.id}
                                                    className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out flex flex-col ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                                                >
                                                    {/* Glass Header - Product Image Area */}
                                                    <div className="relative h-64 flex items-center justify-center overflow-hidden">
                                                        <div className={`absolute inset-0 bg-gradient-to-br ${product.color}`}></div>
                                                        <div className="absolute top-4 right-4 w-12 h-12 bg-white/50 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 text-rose-500 shadow-sm z-10 transition-transform hover:scale-110 cursor-pointer">
                                                            <div className="text-xl">❤</div>
                                                        </div>
                                                        <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/10 z-10 shadow-lg">
                                                            {product.badge}
                                                        </div>

                                                        {/* Product Image */}
                                                        <img
                                                            src={product.image}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700 ease-in-out"
                                                        />
                                                    </div>

                                                    {/* Glass Body - Product Details */}
                                                    <div className="flex-1 p-6 bg-white/40 backdrop-blur-xl border-t border-white/40">
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div>
                                                                <h3 className="text-gray-900 font-black text-xl leading-tight mb-1">{product.name}</h3>
                                                                <p className="text-gray-600 text-sm line-clamp-1">{product.desc}</p>
                                                            </div>
                                                            <div className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-lg border border-white/40">
                                                                <span className="text-yellow-500">★</span>
                                                                <span className="text-gray-900 font-bold text-sm">{product.rating}</span>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between mt-6">
                                                            <div>
                                                                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Price</span>
                                                                <div className="text-2xl font-black text-gray-900">{product.price}</div>
                                                            </div>
                                                            <Link to={`/product/${product.id}`} className="h-12 w-12 bg-gray-900 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-gray-800 hover:scale-105 transition-all">
                                                                <span className="text-xl">➔</span>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Floating Element 1 - Add to Cart */}
                                    <div
                                        className="absolute top-27 right-8 bg-white/60 backdrop-blur-lg p-4 rounded-2xl shadow-xl border border-white/50 transition-all duration-300 ease-out"
                                        style={{
                                            transform: `translate(${mousePosition.x * -0.05}px, ${mousePosition.y * 0.05}px) rotate(6deg)`,
                                            zIndex: 30
                                        }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
                                            <div className="text-sm font-bold text-gray-800">Added to Cart</div>
                                        </div>
                                    </div>

                                    {/* Floating Element 2 - Rating */}
                                    <div
                                        className="absolute bottom-40 left-2 bg-white/60 backdrop-blur-lg p-4 rounded-2xl shadow-xl border border-white/50 transition-all duration-500 ease-out"
                                        style={{
                                            transform: `translate(${mousePosition.x * 0.08}px, ${mousePosition.y * -0.08}px) rotate(-6deg)`,
                                            zIndex: 30
                                        }}
                                    >
                                        <div className="flex flex-col items-center">
                                            <div className="text-2xl font-bold text-gray-900">4.9</div>
                                            <div className="flex text-yellow-400 text-sm">★★★★★</div>
                                            <div className="text-xs text-gray-500 mt-1">From 12k reviews</div>
                                        </div>
                                    </div>

                                    {/* Floating Element 3 - Sale Badge */}
                                    <div
                                        className="absolute top-1/4 left-0 bg-red-500 text-white px-6 py-2 rounded-full shadow-lg transform -rotate-12 transition-all duration-700 ease-out"
                                        style={{
                                            transform: `translate(${mousePosition.x * 0.04}px, ${mousePosition.y * 0.04}px) rotate(-12deg)`,
                                            zIndex: 25
                                        }}
                                    >
                                        <span className="font-bold">50% OFF</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Trust Badges */}
                <section className="py-6 bg-white border-b border-gray-100">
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
                <section className="py-8 lg:py-10 bg-gray-50">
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

                {/* Empty State / Seed Data CTA - Only shows if NO products found */}
                {!loading && electronics.length === 0 && fashion.length === 0 && generalProducts.length === 0 && (
                    <section className="py-12 bg-red-50 border-y border-red-100">
                        <div className="max-w-3xl mx-auto text-center px-4">
                            <h3 className="text-xl font-bold text-red-800 mb-2">No Products Found</h3>
                            <p className="text-red-600 mb-6">The database appears to be empty or products are not categorized correctly.</p>
                            <button
                                onClick={handleSeedData}
                                disabled={isSeeding}
                                className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2 mx-auto"
                            >
                                {isSeeding ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Seeding Database...
                                    </>
                                ) : (
                                    <>
                                        <Truck className="w-5 h-5" />
                                        Add 100 Dummy Products
                                    </>
                                )}
                            </button>
                        </div>
                    </section>
                )}

                {/* Flash Sale Banner */}
                <section className="py-8">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 to-indigo-600 rounded-3xl p-8 md:p-12 shadow-2xl text-white">
                            {/* Decorative Blur */}
                            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white/20 rounded-full blur-3xl"></div>

                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                                <div className="flex items-center gap-6">
                                    <div className="hidden md:flex w-20 h-20 bg-white/20 backdrop-blur-md rounded-2xl items-center justify-center">
                                        <Clock className="w-10 h-10 animate-bounce" />
                                    </div>
                                    <div className="text-center md:text-left">
                                        <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold mb-2 backdrop-blur-sm">
                                            LIMITED TIME OFFER
                                        </div>
                                        <h3 className="text-3xl md:text-4xl font-bold mb-2">Midnight Sale Engine</h3>
                                        <div className="flex items-center justify-center md:justify-start gap-4">
                                            <p className="text-indigo-100 text-lg">Get 50% off on electronics</p>
                                            <div className="flex gap-1 font-mono text-sm bg-black/20 px-2 py-1 rounded-lg">
                                                <span>{String(timeLeft.hours).padStart(2, '0')}</span>:
                                                <span>{String(timeLeft.minutes).padStart(2, '0')}</span>:
                                                <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 items-center">
                                    <div className="text-center sm:text-right hidden lg:block">
                                        <div className="text-3xl font-black">50%</div>
                                        <div className="text-xs text-indigo-200">DISCOUNT</div>
                                    </div>
                                    <Link
                                        to="/category/electronics"
                                        className="px-8 py-4 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all shadow-lg transform hover:-translate-y-1 flex items-center gap-2"
                                    >
                                        Shop Now
                                        <ArrowRight className="w-5 h-5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Electronics Section */}
                <section className="py-8">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-5 h-5 text-blue-500" />
                                    <span className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Best Sellers</span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                    {electronics.length > 0 ? 'Trending in Electronics' : 'Featured Products'}
                                </h2>
                            </div>
                            <Link to="/category/electronics" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
                                View All <ChevronRight className="w-5 h-5" />
                            </Link>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                                {(electronics.length > 0 ? electronics : generalProducts.slice(0, 4)).map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        isWishlisted={wishlist.includes(product.id)}
                                        onWishlistToggle={toggleWishlist}
                                        onAddToCart={handleAddToCart}
                                        onQuickView={(product) => {
                                            setQuickViewProduct(product);
                                            setIsQuickViewOpen(true);
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>





                {/* Fashion Section (Only show if we have fashion or more general products) */}
                {(fashion.length > 0 || generalProducts.length > 4) && (
                    <section className="py-8 bg-gray-50 border-t border-gray-100">
                        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xl">👕</span>
                                        <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Fresh Arrivals</span>
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                        {fashion.length > 0 ? 'New in Fashion' : 'More to Explore'}
                                    </h2>
                                </div>
                                <Link to="/category/fashion" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
                                    View All <ChevronRight className="w-5 h-5" />
                                </Link>
                            </div>

                            {loading ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="bg-gray-200 rounded-2xl h-80 animate-pulse" />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                                    {(fashion.length > 0 ? fashion : generalProducts.slice(4, 8)).map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            isWishlisted={wishlist.includes(product.id)}
                                            onWishlistToggle={toggleWishlist}
                                            onAddToCart={handleAddToCart}
                                            onQuickView={(product) => {
                                                setQuickViewProduct(product);
                                                setIsQuickViewOpen(true);
                                            }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Home Essentials Section */}
                {homeProducts.length > 0 && (
                    <section className="py-8 bg-white border-t border-gray-100">
                        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xl">🏠</span>
                                        <span className="text-sm font-semibold text-green-600 uppercase tracking-wide">Modern Living</span>
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                        Home Essentials
                                    </h2>
                                </div>
                                <Link to="/category/home" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
                                    View All <ChevronRight className="w-5 h-5" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                                {homeProducts.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        isWishlisted={wishlist.includes(product.id)}
                                        onWishlistToggle={toggleWishlist}
                                        onAddToCart={handleAddToCart}
                                        onQuickView={(product) => {
                                            setQuickViewProduct(product);
                                            setIsQuickViewOpen(true);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* Beauty Section */}
                {beautyProducts.length > 0 && (
                    <section className="py-8 bg-gray-50 border-t border-gray-100">
                        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xl">✨</span>
                                        <span className="text-sm font-semibold text-rose-500 uppercase tracking-wide">Glow Up</span>
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                        Beauty & Personal Care
                                    </h2>
                                </div>
                                <Link to="/category/beauty" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
                                    View All <ChevronRight className="w-5 h-5" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
                                {beautyProducts.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        isWishlisted={wishlist.includes(product.id)}
                                        onWishlistToggle={toggleWishlist}
                                        onAddToCart={handleAddToCart}
                                        onQuickView={(product) => {
                                            setQuickViewProduct(product);
                                            setIsQuickViewOpen(true);
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>
                )}



                {/* Testimonials Section */}
                <section className="py-12 bg-white">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-10">Customer Love</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-gray-50 p-6 rounded-2xl">
                                    <div className="flex gap-1 mb-3">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                        ))}
                                    </div>
                                    <p className="text-gray-600 mb-4">"Absolutely love the quality! Shipping was super fast and the packaging was eco-friendly. Will definitely order again."</p>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500">
                                            {String.fromCharCode(64 + i)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Happy Customer {i}</p>
                                            <p className="text-xs text-gray-500">Verified Buyer</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Newsletter Section */}
                <section className="py-12 bg-gray-50 border-t border-gray-200">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                        <div className="bg-blue-600 rounded-3xl p-8 md:p-12 text-center text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                            <div className="relative z-10 max-w-2xl mx-auto">
                                <Mail className="w-12 h-12 mx-auto mb-4 text-blue-200" />
                                <h2 className="text-3xl font-bold mb-4">Get the latest updates</h2>
                                <p className="text-blue-100 mb-8">Subscribe to our newsletter to get exclusive offers and new arrivals directly to your inbox.</p>
                                <div className="flex gap-2 max-w-md mx-auto">
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        className="flex-1 px-4 py-3 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                    <button className="px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors">
                                        Subscribe
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Quick View Modal */}
                <ProductQuickView
                    product={quickViewProduct}
                    isOpen={isQuickViewOpen}
                    onClose={() => setIsQuickViewOpen(false)}
                    onAddToCart={(e, product) => {
                        handleAddToCart(e, product);
                        setIsQuickViewOpen(false);
                    }}
                    isWishlisted={quickViewProduct ? wishlist.includes(quickViewProduct.id) : false}
                    onWishlistToggle={toggleWishlist}
                />

                {/* CTA - Conditional Rendering */}
                <section className="py-10 lg:py-12 bg-gray-900">
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 text-center">
                        {user ? (
                            // Logged In Content
                            <div className="animate-fade-in">
                                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Welcome back, Member!</h2>
                                <p className="text-gray-400 text-lg mb-8 max-w-xl mx-auto">
                                    Don't miss out on our exclusive member-only deals dropping this weekend.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
                                    <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-blue-500/50 transition-colors">
                                        <div className="text-4xl mb-4">🎁</div>
                                        <h3 className="text-white font-bold text-lg mb-2">Member Rewards</h3>
                                        <p className="text-gray-400 text-sm">Earn points on every purchase.</p>
                                    </div>
                                    <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-purple-500/50 transition-colors">
                                        <div className="text-4xl mb-4">⚡</div>
                                        <h3 className="text-white font-bold text-lg mb-2">Early Access</h3>
                                        <p className="text-gray-400 text-sm">Shop sales before everyone else.</p>
                                    </div>
                                    <div className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50 hover:border-green-500/50 transition-colors">
                                        <div className="text-4xl mb-4">🚚</div>
                                        <h3 className="text-white font-bold text-lg mb-2">Priority Shipping</h3>
                                        <p className="text-gray-400 text-sm">Get your orders faster.</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Guest Content (Original)
                            <div className="max-w-3xl mx-auto">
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
                        )}
                    </div>
                </section>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div >
    );
}
