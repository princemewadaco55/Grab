import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, Heart, ChevronRight, Truck, Shield, RotateCcw, Minus, Plus, ShoppingCart, Share2 } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product, ProductReview } from '../types';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';
import Loader from '../components/Loader';
import { useCartAnimation } from '../context/CartAnimationContext';

export default function ProductDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const { addToCart, itemCount } = useCart();
    const { flyToCart } = useCartAnimation();
    const { toasts, addToast, removeToast } = useToast();

    // Review State
    const [reviews, setReviews] = useState<ProductReview[]>([]);
    const [averageRating, setAverageRating] = useState(0);
    const [userReview, setUserReview] = useState({ rating: 5, title: '', comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        if (id) {
            loadProduct();
            loadReviews();
        }
        checkUser();
    }, [id]);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);
    };

    const loadReviews = async () => {
        const { data } = await supabase
            .from('product_reviews')
            .select('*, profiles(full_name)')
            .eq('product_id', id)
            .order('created_at', { ascending: false });

        if (data) {
            setReviews(data);
            const avg = data.reduce((acc, curr) => acc + curr.rating, 0) / (data.length || 1);
            setAverageRating(data.length > 0 ? avg : 4.5);
        }
    };


    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) {
            addToast('Please login to leave a review', 'warning');
            navigate('/login');
            return;
        }

        if (!userReview.comment.trim()) {
            addToast('Please add a comment', 'error');
            return;
        }

        setSubmittingReview(true);
        try {
            const { error } = await supabase.from('product_reviews').insert({
                product_id: id,
                user_id: currentUser.id,
                rating: userReview.rating,
                title: userReview.title,
                comment: userReview.comment
            });

            if (error) {
                if (error.code === '23505') {
                    addToast('You have already reviewed this product', 'warning');
                } else {
                    throw error;
                }
            } else {
                addToast('Review submitted successfully!', 'success');
                setUserReview({ rating: 5, title: '', comment: '' });
                loadReviews();
            }
        } catch (err: any) {
            addToast(err.message || 'Failed to submit review', 'error');
        } finally {
            setSubmittingReview(false);
        }
    };

    const loadProduct = async () => {
        setLoading(true);
        const { data } = await supabase.from('products').select('*').eq('id', id).single();
        if (data) {
            setProduct({
                ...data,
                rating: data.rating || 4.5,
                reviews: data.reviews || 120,
                discount: data.discount || 0,
            });
        }
        setLoading(false);
    };

    const toggleWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            navigate('/login');
            return;
        }
        if (!product) return;

        if (isWishlisted) {
            await supabase.from('wishlist').delete().eq('product_id', product.id).eq('user_id', user.id);
            setIsWishlisted(false);
            addToast('Removed from wishlist', 'info');
        } else {
            await supabase.from('wishlist').insert({ product_id: product.id, user_id: user.id });
            setIsWishlisted(true);
            addToast('Added to wishlist', 'success');
        }
    };

    const handleAddToCart = (e: React.MouseEvent) => {
        if (!product) return;

        // Trigger Fly Animation
        // The image is in the left column. We can query it roughly or pass it.
        // Best to find the main product image on the page.
        const img = document.querySelector('.group img') || document.querySelector('main img');

        if (img) {
            const rect = img.getBoundingClientRect();
            flyToCart(rect, product.image || '');
        }

        addToCart(product, quantity);
        addToast('Added to cart!', 'success');
    };

    const handleShare = async () => {
        if (!product) return;

        try {
            if (navigator.share) {
                await navigator.share({
                    title: product.name,
                    text: product.description || `Check out ${product.name} on Grab!`,
                    url: window.location.href,
                });
            } else {
                await navigator.clipboard.writeText(window.location.href);
                addToast('Link copied to clipboard!', 'success');
            }
        } catch (error) {
            console.error('Error sharing:', error);
            // Don't show error if user cancelled share dialog
            if ((error as Error).name !== 'AbortError') {
                addToast('Failed to share', 'error');
            }
        }
    };

    const handleBuyNow = () => {
        if (!product) return;
        addToCart(product, quantity);
        navigate('/checkout');
    };

    // Mock Specs based on category (since we don't have real DB fields yet)
    const getProductSpecs = (category: string = 'General') => {
        const specs: Record<string, { label: string; value: string }[]> = {
            'Electronics': [
                { label: 'Model Name', value: 'Pro Series X1' },
                { label: 'Color', value: 'Midnight Black' },
                { label: 'Headphone Type', value: 'Over Ear' },
                { label: 'Connectivity', value: 'Bluetooth 5.2 & AUX' },
                { label: 'Battery Life', value: 'Up to 40 Hours (ANC On)' },
                { label: 'Charging Time', value: '1.5 Hours' },
                { label: 'Driver Size', value: '40mm Dynamic Drivers' },
                { label: 'Water Resistance', value: 'IPX4 Splash Proof' },
                { label: 'Warranty', value: '1 Year Manufacturer Warranty' },
                { label: 'Box Contents', value: 'Headphones, Carry Case, USB-C Cable, AUX Cable' }
            ],
            'Fashion': [
                { label: 'Fabric', value: '100% Premium Cotton' },
                { label: 'Fit', value: 'Regular Modern Fit' },
                { label: 'Pattern', value: 'Solid / Textured' },
                { label: 'Sleeve Length', value: 'Full Sleeve' },
                { label: 'Collar Type', value: 'Spread Collar' },
                { label: 'Occasion', value: 'Casual / Smart Casual' },
                { label: 'Care Instructions', value: 'Machine Wash Cold, Do Not Bleach' },
                { label: 'Country of Origin', value: 'India' },
                { label: 'Style Code', value: 'GRAB-FS-2024' }
            ],
            'Home': [
                { label: 'Material', value: 'Solid Sheesham Wood' },
                { label: 'Finish', value: 'Matte Walnut Finish' },
                { label: 'Dimensions', value: 'H 85cm x W 120cm x D 40cm' },
                { label: 'Weight', value: '15 kg' },
                { label: 'Assembly', value: 'DIY (Do It Yourself)' },
                { label: 'Style', value: 'Mid-Century Modern' },
                { label: 'Care', value: 'Wipe with dry cloth' },
                { label: 'Warranty', value: '1 Year on Manufacturing Defects' }
            ],
            'Beauty': [
                { label: 'Skin Type', value: 'All Skin Types' },
                { label: 'Formulation', value: 'Lightweight Serum' },
                { label: 'Key Ingredients', value: 'Vitamin C, Hyaluronic Acid' },
                { label: 'Volume', value: '30ml' },
                { label: 'Concern', value: 'Dullness, Fine Lines' },
                { label: 'Preference', value: 'Cruelty-Free, Paraben-Free' },
                { label: 'Usage', value: 'Apply twice daily' },
                { label: 'Origin', value: 'France' }
            ],
            'Sports': [
                { label: 'Sport Type', value: 'Training / Fitness' },
                { label: 'Material', value: 'High-Tensile Steel / Foam' },
                { label: 'Size', value: 'Standard Adjustable' },
                { label: 'Color', value: 'Graphite Grey' },
                { label: 'Skill Level', value: 'Beginner to Advanced' },
                { label: 'Weight', value: '2.5 kg' },
                { label: 'Box Contents', value: 'Equipment, Tool Kit, Manual' },
                { label: 'Warranty', value: '6 Months Limited' }
            ],
            'Books': [
                { label: 'Author', value: 'Best Selling Author' },
                { label: 'Language', value: 'English' },
                { label: 'Binding', value: 'Hardcover' },
                { label: 'Publisher', value: 'Grab Publishing House' },
                { label: 'Genre', value: 'Contemporary Fiction' },
                { label: 'ISBN', value: '978-3-16-148410-0' },
                { label: 'Pages', value: '342' },
                { label: 'Publication Year', value: '2023' }
            ]
        };
        return specs[category] || [
            { label: 'Brand', value: 'Premium Selection' },
            { label: 'Model', value: '2024 Edition' },
            { label: 'Material', value: 'High Quality Grade' },
            { label: 'Color', value: 'Standard' },
            { label: 'Warranty', value: '1 Year' },
            { label: 'Country of Origin', value: 'Imported' },
            { label: 'Return Policy', value: '30 Days Easy Return' },
            { label: 'Packaging', value: 'Secure Eco-friendly Box' }
        ];
    };



    if (loading) {
        return <Loader />;
    }

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
                    <p className="text-gray-500 mb-6">The product you are looking for does not exist.</p>
                    <Link to="/" className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition">
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    const discountedPrice = product.discount ? product.price * (1 - product.discount / 100) : product.price;

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-28 lg:h-32" /> {/* Spacer */}

            {/* Breadcrumb - Clean & Minimal */}
            <div className="border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <nav className="flex items-center gap-2 text-sm text-gray-500">
                        <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                        <Link to={`/category/${product.category?.toLowerCase()}`} className="hover:text-blue-600 transition-colors">
                            {product.category}
                        </Link>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</span>
                    </nav>
                </div>
            </div>

            <main className="flex-1 py-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid lg:grid-cols-2 gap-12 xl:gap-20">
                        {/* Left Column: Image Showcase */}
                        <div className="relative group">
                            {/* Abstract decorative blob */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-50/50 rounded-full blur-3xl -z-10"></div>

                            <div className="relative bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/50 flex items-center justify-center aspect-square overflow-hidden p-0">
                                {product.discount && product.discount > 0 && (
                                    <div className="absolute top-6 left-6 z-10">
                                        <span className="bg-red-500 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg shadow-red-500/20">
                                            {product.discount}% OFF
                                        </span>
                                    </div>
                                )}
                                <div className="absolute top-6 right-6 z-10 flex flex-col gap-3">
                                    <button
                                        onClick={toggleWishlist}
                                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md hover:scale-110 ${isWishlisted ? 'bg-white text-red-500 shadow-red-100' : 'bg-white text-gray-400 hover:text-red-500'}`}
                                    >
                                        <Heart className={`w-6 h-6 ${isWishlisted ? 'fill-current' : ''}`} />
                                    </button>
                                    <button
                                        onClick={handleShare}
                                        className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-400 hover:text-blue-600 shadow-md transition-all hover:scale-110"
                                        title="Share Product"
                                    >
                                        <Share2 className="w-6 h-6" />
                                    </button>
                                </div>
                                <img
                                    src={product.image || 'https://via.placeholder.com/600'}
                                    alt={product.name}
                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                />
                            </div>

                            {/* Thumbnails (Placeholder for future implementation) */}
                            <div className="flex gap-4 mt-6 justify-center">
                                {[1, 2, 3].map((_, idx) => (
                                    <div key={idx} className={`w-20 h-20 rounded-xl border-2 cursor-pointer p-2 ${idx === 0 ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-gray-300'}`}>
                                        <img src={product.image || ''} className="w-full h-full object-contain" alt="" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Column: Product Details */}
                        <div className="flex flex-col justify-center">
                            <div className="mb-2">
                                <span className="text-blue-600 font-bold uppercase tracking-wider text-sm">{product.category}</span>
                            </div>
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 mb-4 leading-tight">
                                {product.name}
                            </h1>

                            {/* Ratings */}
                            <div className="flex items-center gap-4 mb-8">
                                <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star key={s} className={`w-5 h-5 ${s <= Math.round(product.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                                    ))}
                                </div>
                                <span className="text-sm font-medium text-gray-500 border-l border-gray-200 pl-4">{product.reviews || 0} verified reviews</span>
                            </div>

                            {/* Price Section */}
                            <div className="flex items-end gap-4 mb-8">
                                <span className="text-5xl font-black text-gray-900">
                                    ₹{discountedPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                </span>
                                {product.discount && product.discount > 0 && (
                                    <div className="flex flex-col mb-2">
                                        <span className="text-xl text-gray-400 line-through font-medium">
                                            ₹{product.price.toLocaleString('en-IN')}
                                        </span>
                                        <span className="text-sm font-bold text-green-600">
                                            Save ₹{(product.price - discountedPrice).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Description */}
                            <p className="text-gray-600 text-lg leading-relaxed mb-8">
                                {product.description || 'Experience premium quality with this exceptional product. Designed for durability and performance, it meets all your expectations and more. Perfect for daily use.'}
                            </p>

                            {/* Quantity Selector */}
                            <div className="flex items-center gap-6 mb-8">
                                <span className="text-gray-900 font-bold">Quantity</span>
                                <div className="flex items-center bg-gray-100 rounded-full p-1">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 flex items-center justify-center shadow-sm transition-colors"
                                    >
                                        <Minus className="w-4 h-4 text-gray-900" />
                                    </button>
                                    <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="w-10 h-10 rounded-full bg-white hover:bg-gray-50 flex items-center justify-center shadow-sm transition-colors"
                                    >
                                        <Plus className="w-4 h-4 text-gray-900" />
                                    </button>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-4 mb-10">
                                <button
                                    onClick={handleAddToCart}
                                    className="py-4 px-6 rounded-2xl bg-white border-2 border-blue-600 text-blue-600 font-bold text-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <ShoppingCart className="w-5 h-5" />
                                    Add to Cart
                                </button>
                                <button
                                    onClick={handleBuyNow}
                                    className="py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold text-lg hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-1"
                                >
                                    Buy Now
                                </button>
                            </div>

                            {/* Trust Badges */}
                            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-100">
                                {[
                                    { icon: Truck, label: 'Free Delivery', sub: 'On orders over ₹499' },
                                    { icon: RotateCcw, label: 'Easy Returns', sub: '30-day return policy' },
                                    { icon: Shield, label: 'Secure Payment', sub: '100% secure checkout' },
                                ].map((item, idx) => (
                                    <div key={idx} className="flex gap-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                                            <item.icon className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 text-sm">{item.label}</h4>
                                            <p className="text-xs text-gray-500">{item.sub}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Product Information / Specs Section */}
                    <div className="mt-20">
                        <h2 className="text-3xl font-bold text-gray-900 mb-8">Product Information</h2>
                        <div className="bg-gray-50 rounded-3xl p-8 lg:p-12 border border-gray-100">

                            {/* Specifications Grid */}
                            <div className="grid md:grid-cols-2 gap-y-8 gap-x-20 mb-12">
                                {getProductSpecs(product.category).map((spec, idx) => (
                                    <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline gap-4 border-b border-gray-200 pb-4 last:border-0 last:pb-0 sm:border-0 sm:pb-0">
                                        <span className="text-sm font-bold text-gray-500 w-40 shrink-0 uppercase tracking-wide">{spec.label}</span>
                                        <span className="text-lg font-medium text-gray-900">{spec.value}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Key Features & Description Split */}
                            <div className="grid lg:grid-cols-3 gap-12 pt-10 border-t border-gray-200">
                                <div className="lg:col-span-1">
                                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                        <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
                                        Key Features
                                    </h3>
                                    <ul className="space-y-4">
                                        {[
                                            'Premium Build Quality',
                                            'Designed for Durability',
                                            'Energy Efficient Performance',
                                            'Eco-Friendly Materials',
                                            'User-Centric Ergonomics',
                                            'Advanced Safety Features'
                                        ].map((feature, i) => (
                                            <li key={i} className="flex items-start gap-3 text-gray-700">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2.5 shrink-0"></div>
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="lg:col-span-2">
                                    <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                        <div className="w-1 h-6 bg-blue-600 rounded-full"></div>
                                        Detailed Description
                                    </h3>
                                    <div className="prose prose-lg text-gray-600 leading-relaxed space-y-6">
                                        <p>
                                            {product.description || 'Elevate your daily experience with this masterfully crafted product, designed to blend seamless functionality with modern aesthetics. Every detail has been meticulously engineered to ensure superior performance, making it an indispensable addition to your lifestyle.'}
                                        </p>
                                        <p>
                                            Constructed from high-grade materials, it promises longevity and resilience against daily wear and tear. Whether you are using it at home, in the office, or on the go, its versatile design adapts to your needs, providing comfort and efficiency without compromise.
                                        </p>
                                        <p>
                                            Experience the perfect harmony of innovation and tradition. Our commitment to quality ensures that each unit undergoes rigorous testing, guaranteeing that you receive nothing but the best. Join thousands of satisfied customers who have made this their top choice for reliability and style.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Reviews Section */}
                    <div className="mt-24 border-t border-gray-100 pt-16">
                        <div className="flex items-center justify-between mb-12">
                            <h2 className="text-3xl font-bold text-gray-900">Customer Reviews</h2>
                            <button className="text-blue-600 font-bold hover:underline">View all reviews</button>
                        </div>

                        <div className="grid lg:grid-cols-3 gap-12">
                            {/* Rating Summary */}
                            <div className="bg-gray-50 rounded-2xl p-8 h-fit">
                                <div className="text-center mb-8">
                                    <div className="text-6xl font-black text-gray-900 mb-2">{averageRating.toFixed(1)}</div>
                                    <div className="flex justify-center gap-1 mb-2">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className={`w-5 h-5 ${s <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                                        ))}
                                    </div>
                                    <p className="text-gray-500 text-sm">{reviews.length} ratings</p>
                                </div>
                                <div className="space-y-3">
                                    {[5, 4, 3, 2, 1].map((star) => (
                                        <div key={star} className="flex items-center gap-3 text-sm">
                                            <span className="font-bold text-gray-700 w-3">{star}</span>
                                            <Star className="w-3 h-3 text-gray-400" />
                                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-yellow-400 rounded-full"
                                                    style={{ width: `${(reviews.filter(r => r.rating === star).length / (reviews.length || 1)) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-gray-400 w-8 text-right">{Math.round((reviews.filter(r => r.rating === star).length / (reviews.length || 1)) * 100)}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Reviews Grid */}
                            <div className="lg:col-span-2 space-y-6">
                                {reviews.length > 0 ? (
                                    reviews.map((review) => (
                                        <div key={review.id} className="bg-white border border-gray-100 rounded-2xl p-6  hover:shadow-lg transition-shadow">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center font-bold text-blue-600">
                                                        {review.profiles?.full_name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-900">{review.profiles?.full_name || 'Anonymous'}</h4>
                                                        <div className="flex gap-0.5">
                                                            {[1, 2, 3, 4, 5].map((s) => (
                                                                <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="text-sm text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <h5 className="font-bold text-gray-900 mb-2">{review.title}</h5>
                                            <p className="text-gray-600 leading-relaxed text-sm">{review.comment}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50">
                                        <p className="text-gray-500">No reviews yet. Be the first to share your thoughts!</p>
                                    </div>
                                )}

                                <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
                                    <h3 className="font-bold text-gray-900 mb-2">Write a Review</h3>
                                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                                        <div className="flex gap-2 mb-4">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() => setUserReview({ ...userReview, rating: s })}
                                                    className="focus:outline-none transition-transform hover:scale-110"
                                                >
                                                    <Star className={`w-6 h-6 ${s <= userReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                                </button>
                                            ))}
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Title of your review"
                                            value={userReview.title}
                                            onChange={(e) => setUserReview({ ...userReview, title: e.target.value })}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                        />
                                        <textarea
                                            placeholder="Share your experience..."
                                            value={userReview.comment}
                                            onChange={(e) => setUserReview({ ...userReview, comment: e.target.value })}
                                            rows={4}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={submittingReview}
                                            className="px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors disabled:opacity-50"
                                        >
                                            {submittingReview ? 'Submitting...' : 'Post Review'}
                                        </button>
                                    </form>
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
