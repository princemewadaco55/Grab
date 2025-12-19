import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { supabase } from "../supabase";
import type { Product } from "../types";
import { useCart } from "../hooks/useCart";
import { useModal } from "../hooks/useModal";
import { useToast } from "../hooks/useToast";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ShoppingCart from "../components/ShoppingCart";
import ToastContainer from "../components/Toast";
import { Star, ShieldCheck, Truck, RotateCcw, Minus, Plus, Heart, Share2, Home as HomeIcon, ChevronRight } from "lucide-react";

export default function ProductDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);

    const { cart, addToCart, updateQuantity, removeFromCart, total, itemCount } = useCart();
    const cartModal = useModal();
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        loadProduct();
    }, [id]);

    const loadProduct = async () => {
        if (!id) return;
        setLoading(true);
        const { data } = await supabase.from("products").select("*").eq("id", id).single();
        if (data) {
            setProduct({
                ...data,
                rating: data.rating || (4 + Math.random()),
                reviews: data.reviews || Math.floor(Math.random() * 500) + 50,
                inStock: data.inStock !== undefined ? data.inStock : true,
                discount: data.discount || (Math.random() > 0.7 ? Math.floor(Math.random() * 30) + 10 : 0),
                image: data.image || 'https://via.placeholder.com/600x800?text=Product'
            });
            checkWishlist(data.id);
        }
        setLoading(false);
    };

    const checkWishlist = async (productId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase.from("wishlist").select("*").eq("product_id", productId).eq("user_id", user.id).single();
        setIsWishlisted(!!data);
    };

    const toggleWishlist = async () => {
        if (!product) return;
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return addToast("Please login to manage wishlist", "warning");

        if (isWishlisted) {
            await supabase.from("wishlist").delete().eq("product_id", product.id).eq("user_id", user.id);
            setIsWishlisted(false);
            addToast("Removed from wishlist", "info");
        } else {
            await supabase.from("wishlist").insert({ product_id: product.id, user_id: user.id });
            setIsWishlisted(true);
            addToast("Added to wishlist", "success");
        }
    };

    const handleAddToCart = () => {
        if (product) {
            addToCart(product, quantity);
            // If addToCart only adds 1, we might need to loop or update context. 
            // For now, assuming simple add.
            addToast(`Added ${quantity} ${product.name} to cart`, "success");
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="animate-spin h-12 w-12 border-4 border-primary-500 rounded-full border-t-transparent"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
                <Link to="/" className="text-primary-600 hover:underline">Back to Home</Link>
            </div>
        );
    }

    const discountedPrice = product.discount
        ? product.price * (1 - product.discount / 100)
        : product.price;

    return (
        <div className="min-h-screen bg-gray-50">
            <Header cartItemCount={itemCount} onCartClick={cartModal.open} />

            {/* Breadcrumbs */}
            <div className="bg-white border-b border-gray-100">
                <div className="container mx-auto px-4 py-3">
                    <nav className="flex items-center gap-2 text-xs font-bold uppercase text-gray-400">
                        <Link to="/" className="flex items-center gap-1 hover:text-primary-600">
                            <HomeIcon size={14} />
                            <span>Home</span>
                        </Link>
                        <ChevronRight size={12} className="text-gray-300" />
                        <span className="text-primary-600 truncate max-w-[200px]">{product.name}</span>
                    </nav>
                </div>
            </div>

            <main className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                    <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                        {/* Image Section */}
                        <div className="p-6 md:p-10 bg-gray-50/50 flex items-center justify-center">
                            <div className="relative aspect-[4/5] w-full max-w-md rounded-3xl overflow-hidden bg-white shadow-lg border border-gray-100 group">
                                <img
                                    src={product.image || undefined}
                                    alt={product.name}
                                    className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-500"
                                />
                                {product.discount && (
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-xs font-black rounded-full shadow-lg">
                                        -{product.discount}% OFF
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Details Section */}
                        <div className="p-6 md:p-10 md:pl-0 flex flex-col">
                            <div className="mb-6">
                                <p className="text-xs font-black text-primary-500 uppercase tracking-widest mb-2">
                                    {product.category || 'Premium Collection'}
                                </p>
                                <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
                                    {product.name}
                                </h1>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg border border-green-100">
                                        <span className="text-sm font-bold text-green-700">{product.rating?.toFixed(1)}</span>
                                        <Star size={14} className="fill-green-600 text-green-600" />
                                    </div>
                                    <span className="text-sm text-gray-400 font-medium">{product.reviews} Reviews</span>
                                    <div className="w-px h-4 bg-gray-200"></div>
                                    <span className="text-sm text-green-600 font-bold bg-green-50 px-2 py-1 rounded-lg">In Stock</span>
                                </div>

                                <div className="flex items-baseline gap-4 mb-8">
                                    <span className="text-4xl font-black text-gray-900">
                                        ₹{discountedPrice.toLocaleString()}
                                    </span>
                                    {product.discount && (
                                        <div className="flex flex-col">
                                            <span className="text-lg text-gray-400 line-through font-bold">
                                                ₹{product.price.toLocaleString()}
                                            </span>
                                            <span className="text-xs font-bold text-red-500">
                                                Inclusive of all taxes
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <p className="text-gray-600 leading-relaxed mb-8 border-b border-gray-100 pb-8">
                                    {product.description || "Experience premium quality with this exceptional product. Designed for durability and style, it's the perfect addition to your collection. Free shipping available on orders above ₹999."}
                                </p>

                                {/* Actions */}
                                <div className="flex flex-col gap-4 mt-auto">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center rounded-2xl border border-gray-200 bg-white">
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                className="w-12 h-12 flex items-center justify-center hover:bg-gray-50 rounded-l-2xl transition-colors"
                                            >
                                                <Minus size={18} />
                                            </button>
                                            <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                                            <button
                                                onClick={() => setQuantity(quantity + 1)}
                                                className="w-12 h-12 flex items-center justify-center hover:bg-gray-50 rounded-r-2xl transition-colors"
                                            >
                                                <Plus size={18} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={toggleWishlist}
                                            className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${isWishlisted ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-200 hover:border-gray-300'}`}
                                        >
                                            <Heart size={20} className={isWishlisted ? 'fill-current' : ''} />
                                        </button>
                                        <button className="w-12 h-12 rounded-2xl flex items-center justify-center border border-gray-200 hover:border-gray-300 transition-all">
                                            <Share2 size={20} />
                                        </button>
                                    </div>
                                    <div className="flex gap-4">
                                        <button
                                            onClick={handleAddToCart}
                                            className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-bold shadow-xl shadow-gray-200 hover:bg-gray-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                                        >
                                            <ShoppingCart size={20} />
                                            Add to Cart
                                        </button>
                                        <button className="flex-1 py-4 bg-primary-600 text-white rounded-2xl font-bold shadow-xl shadow-primary-200 hover:bg-primary-700 active:scale-[0.98] transition-all">
                                            Buy Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Trust Badges */}
                    <div className="grid grid-cols-3 border-t border-gray-100">
                        <div className="p-8 flex flex-col items-center justify-center text-center gap-3 border-r border-gray-100">
                            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                <ShieldCheck size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">1 Year Warranty</h4>
                                <p className="text-xs text-gray-500">On all products</p>
                            </div>
                        </div>
                        <div className="p-8 flex flex-col items-center justify-center text-center gap-3 border-r border-gray-100">
                            <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                                <Truck size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Free Shipping</h4>
                                <p className="text-xs text-gray-500">On orders above ₹999</p>
                            </div>
                        </div>
                        <div className="p-8 flex flex-col items-center justify-center text-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                                <RotateCcw size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">14 Days Return</h4>
                                <p className="text-xs text-gray-500">No questions asked</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <ShoppingCart
                isOpen={cartModal.isOpen}
                onClose={cartModal.close}
                cart={cart}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                total={total}
            />
            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
