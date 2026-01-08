import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, Heart, ChevronRight, Truck, Shield, RotateCcw, Minus, Plus, ShoppingCart } from 'lucide-react';
import { supabase } from '../supabase';
import type { Product, ProductReview } from '../types';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

export default function ProductDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const { addToCart, itemCount } = useCart();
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
        const { data, error } = await supabase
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

    const handleAddToCart = () => {
        if (!product) return;
        addToCart(product, quantity);
        addToast('Added to cart!', 'success');
        navigate('/cart');
    };

    const handleBuyNow = () => {
        if (!product) return;
        addToCart(product, quantity);
        navigate('/checkout');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-slate-500">Product not found</p>
            </div>
        );
    }

    const discountedPrice = product.discount ? product.price * (1 - product.discount / 100) : product.price;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-32 sm:h-36 md:h-40" />

            {/* Breadcrumb */}
            <div className="bg-white border-b border-slate-100">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
                    <nav className="flex items-center gap-2 text-sm">
                        <Link to="/" className="text-slate-500 hover:text-primary-600">Home</Link>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                        <Link to={`/category/${product.category?.toLowerCase()}`} className="text-slate-500 hover:text-primary-600">
                            {product.category}
                        </Link>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-900 font-medium line-clamp-1">{product.name}</span>
                    </nav>
                </div>
            </div>

            <main className="flex-1 py-8">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
                        <div className="grid lg:grid-cols-2">
                            {/* Image */}
                            <div className="relative bg-slate-50 p-8 flex items-center justify-center min-h-[400px]">
                                {product.discount && product.discount > 0 && (
                                    <div className="absolute top-4 left-4 px-3 py-1.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-bold rounded-lg shadow-teal">
                                        {product.discount}% OFF
                                    </div>
                                )}
                                <button
                                    onClick={toggleWishlist}
                                    className={`absolute top-4 right-4 w-11 h-11 rounded-xl flex items-center justify-center transition-all shadow-soft ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-slate-400 hover:text-red-500'
                                        }`}
                                >
                                    <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                                </button>
                                <img
                                    src={product.image || 'https://via.placeholder.com/400'}
                                    alt={product.name}
                                    className="max-h-[400px] object-contain"
                                />
                            </div>

                            {/* Details */}
                            <div className="p-8 lg:p-10">
                                <p className="text-sm font-semibold text-primary-600 mb-2">{product.category}</p>
                                <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 mb-4">{product.name}</h1>

                                {/* Rating */}
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex items-center gap-1 px-3 py-1 bg-primary-50 rounded-lg">
                                        <Star className="w-4 h-4 fill-primary-500 text-primary-500" />
                                        <span className="text-sm font-bold text-primary-700">{(product.rating || 4.5).toFixed(1)}</span>
                                    </div>
                                    <span className="text-slate-500">{product.reviews || 120} reviews</span>
                                </div>

                                {/* Price */}
                                <div className="flex items-baseline gap-3 mb-6">
                                    <span className="text-3xl lg:text-4xl font-bold text-slate-900">
                                        ₹{discountedPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                    </span>
                                    {product.discount && product.discount > 0 && (
                                        <>
                                            <span className="text-xl text-slate-400 line-through">
                                                ₹{product.price.toLocaleString('en-IN')}
                                            </span>
                                            <span className="text-sm font-semibold text-primary-600">
                                                Save ₹{(product.price - discountedPrice).toLocaleString('en-IN')}
                                            </span>
                                        </>
                                    )}
                                </div>

                                {/* Description */}
                                <p className="text-slate-600 mb-8 leading-relaxed">
                                    {product.description || 'High quality product with premium materials. Built to last with exceptional performance.'}
                                </p>

                                {/* Quantity */}
                                <div className="flex items-center gap-4 mb-8">
                                    <span className="text-sm font-semibold text-slate-700">Quantity:</span>
                                    <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="w-10 h-10 rounded-lg hover:bg-white flex items-center justify-center transition-colors"
                                        >
                                            <Minus className="w-4 h-4 text-slate-600" />
                                        </button>
                                        <span className="w-12 text-center font-bold">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="w-10 h-10 rounded-lg hover:bg-white flex items-center justify-center transition-colors"
                                        >
                                            <Plus className="w-4 h-4 text-slate-600" />
                                        </button>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-4 mb-8">
                                    <button
                                        onClick={handleAddToCart}
                                        className="flex-1 btn btn-outline py-4 text-base"
                                    >
                                        <ShoppingCart className="w-5 h-5" />
                                        Add to Cart
                                    </button>
                                    <button
                                        onClick={handleBuyNow}
                                        className="flex-1 btn btn-primary py-4 text-base"
                                    >
                                        Buy Now
                                    </button>
                                </div>

                                {/* Features */}
                                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100">
                                    {[
                                        { icon: Truck, label: 'Free Delivery' },
                                        { icon: RotateCcw, label: '7 Day Returns' },
                                        { icon: Shield, label: 'Warranty' },
                                    ].map((f) => (
                                        <div key={f.label} className="text-center">
                                            <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                                                <f.icon className="w-5 h-5 text-primary-600" />
                                            </div>
                                            <p className="text-xs font-medium text-slate-600">{f.label}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Reviews Section */}
            <section className="bg-white border-t border-slate-100 py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="grid lg:grid-cols-3 gap-12">
                        {/* Review Summary */}
                        <div className="lg:col-span-1">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6">Ratings & Reviews</h2>
                            <div className="flex items-center gap-6 mb-8">
                                <div className="text-center">
                                    <div className="text-5xl font-black text-slate-900 mb-1">{averageRating.toFixed(1)}</div>
                                    <div className="flex justify-center mb-1">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className={`w-4 h-4 ${s <= Math.round(averageRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                                        ))}
                                    </div>
                                    <p className="text-sm text-slate-500 font-medium">{reviews.length} total reviews</p>
                                </div>
                                <div className="flex-1 space-y-2">
                                    {[5, 4, 3, 2, 1].map((s) => (
                                        <div key={s} className="flex items-center gap-3">
                                            <span className="text-xs font-bold text-slate-600 w-2">{s}</span>
                                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-amber-400 rounded-full"
                                                    style={{ width: `${(reviews.filter(r => r.rating === s).length / (reviews.length || 1)) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Write a Review */}
                            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                <h3 className="font-bold text-slate-900 mb-2">Write a Review</h3>
                                <p className="text-sm text-slate-500 mb-6">Share your thoughts with other customers</p>
                                <form onSubmit={handleReviewSubmit} className="space-y-4">
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setUserReview({ ...userReview, rating: s })}
                                                className="hover:scale-110 transition-transform"
                                            >
                                                <Star className={`w-6 h-6 ${s <= userReview.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                                            </button>
                                        ))}
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Review Title"
                                        value={userReview.title}
                                        onChange={(e) => setUserReview({ ...userReview, title: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                    />
                                    <textarea
                                        placeholder="Your detailed review..."
                                        rows={4}
                                        value={userReview.comment}
                                        onChange={(e) => setUserReview({ ...userReview, comment: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all resize-none"
                                    />
                                    <button
                                        type="submit"
                                        disabled={submittingReview}
                                        className="w-full btn btn-primary py-3"
                                    >
                                        {submittingReview ? 'Submitting...' : 'Post Review'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Recent Reviews List */}
                        <div className="lg:col-span-2 space-y-8">
                            <h3 className="text-xl font-bold text-slate-900">Recent Customer Reviews</h3>
                            {reviews.length === 0 ? (
                                <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                                    <p className="text-slate-500">No reviews yet. Be the first to review this product!</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="pb-6 border-b border-slate-100 last:border-0">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs uppercase">
                                                        {review.profiles?.full_name?.charAt(0) || 'U'}
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-900">{review.profiles?.full_name || 'Anonymous User'}</span>
                                                </div>
                                                <span className="text-xs text-slate-400">{new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            </div>
                                            <div className="flex items-center gap-1 mb-2">
                                                {[1, 2, 3, 4, 5].map((s) => (
                                                    <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                                                ))}
                                            </div>
                                            <h4 className="font-bold text-slate-900 mb-1">{review.title}</h4>
                                            <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
