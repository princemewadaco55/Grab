import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import type { Product } from "../types";
import { useCart } from "../hooks/useCart";
import { useModal } from "../hooks/useModal";
import { useToast } from "../hooks/useToast";

import Header from "../components/Header";
import Footer from "../components/Footer";
import ShoppingCart from "../components/ShoppingCart";
import ToastContainer from "../components/Toast";

import {
    Star,
    Heart,
    ShoppingCart as CartIcon,
    Zap,
    Tag,
    ChevronRight,
    MapPin,
    RotateCcw,
    ShieldCheck
} from "lucide-react";

export default function ProductDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [pincode, setPincode] = useState("");

    const { cart, addToCart, removeFromCart, total, itemCount } = useCart();
    const cartModal = useModal();
    const { toasts, addToast, removeToast } = useToast();

    useEffect(() => {
        if (!id) return;
        loadProduct();
        window.scrollTo(0, 0);
    }, [id]);

    const loadProduct = async () => {
        setLoading(true);
        const { data } = await supabase.from("products").select("*").eq("id", id).single();

        if (!data) {
            setProduct(null);
            setLoading(false);
            return;
        }

        const stableProduct: Product = {
            ...data,
            rating: data.rating ?? 4.5,
            reviews: data.reviews ?? 120,
            inStock: data.inStock ?? true,
            discount: data.discount ?? 0,
            image: data.image || "https://via.placeholder.com/600x800",
        };

        setProduct(stableProduct);
        await checkWishlist(data.id);
        setLoading(false);
    };

    const checkWishlist = async (productId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase.from("wishlist").select("id").eq("product_id", productId).eq("user_id", user.id).single();
        setIsWishlisted(!!data);
    };

    const toggleWishlist = async () => {
        if (!product) return;
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            navigate('/login');
            return;
        }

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
        if (!product || !product.inStock) return;
        addToCart(product, 1);
        navigate('/cart');
    };

    const handleBuyNow = () => {
        if (!product || !product.inStock) return;
        addToCart(product, 1);
        navigate('/checkout');
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;
    if (!product) return <div className="h-screen flex items-center justify-center">Product not found</div>;

    const discountedPrice = product.discount ? product.price * (1 - product.discount / 100) : product.price;

    return (
        <div className="min-h-screen bg-[#f1f2f4]">
            <Header cartItemCount={itemCount} onCartClick={cartModal.open} />

            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <div className="bg-white shadow-sm mb-4">
                <div className="container mx-auto px-4 py-2">
                    <nav className="flex items-center gap-2 text-xs text-gray-500">
                        <Link to="/home" className="hover:text-primary-600">Home</Link>
                        <ChevronRight size={10} />
                        <Link to={`/category/${product.category}`} className="hover:text-primary-600">{product.category}</Link>
                        <ChevronRight size={10} />
                        <span className="text-gray-900 truncate max-w-[200px]">{product.name}</span>
                    </nav>
                </div>
            </div>

            <main className="container mx-auto px-4 max-w-[1600px] mb-8">
                <div className="bg-white flex flex-col lg:flex-row gap-0 shadow-sm border border-gray-100">

                    {/* LEFT COLUMN: Gallery & Actions (Sticky) */}
                    <div className="lg:w-[40%] p-4 lg:p-6 lg:sticky lg:top-[80px] h-fit bg-white z-10">
                        <div className="relative border border-gray-100 p-4 mb-6 flex items-center justify-center h-[400px]">
                            <button onClick={toggleWishlist} className="absolute top-4 right-4 z-10 p-2 rounded-full border border-gray-200 bg-white shadow-sm hover:scale-105 transition-transform">
                                <Heart size={20} className={isWishlisted ? "fill-red-500 text-red-500" : "text-gray-300"} />
                            </button>
                            <img src={product.image || ''} alt={product.name} className="max-h-full max-w-full object-contain" />
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleAddToCart}
                                className="flex-1 bg-[#ff9f00] hover:bg-[#f39400] text-white py-4 font-bold text-lg uppercase shadow-sm flex items-center justify-center gap-2 rounded-sm"
                            >
                                <CartIcon size={20} className="fill-white" />
                                Add to Cart
                            </button>
                            <button
                                onClick={handleBuyNow}
                                className="flex-1 bg-[#fb641b] hover:bg-[#e45b18] text-white py-4 font-bold text-lg uppercase shadow-sm flex items-center justify-center gap-2 rounded-sm"
                            >
                                <Zap size={20} className="fill-white" />
                                Buy Now
                            </button>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Details (Scrollable) */}
                    <div className="lg:w-[60%] p-4 lg:p-6 lg:pl-0">
                        <h1 className="text-xl text-gray-900 font-medium mb-2">{product.name}</h1>

                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-0.5 rounded-[2px] text-sm font-bold">
                                {product.rating?.toFixed(1)} <Star size={12} className="fill-white" />
                            </div>
                            <span className="text-gray-500 font-medium text-sm">{product.reviews?.toLocaleString()} Ratings & Reviews</span>
                            <img src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62673a.png" alt="Assured" className="h-5" />
                        </div>

                        <div className="flex items-baseline gap-3 mb-4">
                            <span className="text-3xl font-bold text-gray-900">₹{discountedPrice.toLocaleString()}</span>
                            {product.discount ? (
                                <>
                                    <span className="text-gray-500 line-through">₹{product.price.toLocaleString()}</span>
                                    <span className="text-green-600 font-bold text-sm tracking-wide">{product.discount}% off</span>
                                </>
                            ) : null}
                        </div>

                        {/* Offers */}
                        <div className="mb-6 space-y-2">
                            <h3 className="font-bold text-sm text-gray-900 mb-2">Available offers</h3>
                            <div className="flex items-start gap-2 text-sm text-gray-800">
                                <Tag size={16} className="text-green-600 mt-0.5 shrink-0" />
                                <span><span className="font-bold">Bank Offer</span> 10% off on Axis Bank Credit Card, up to ₹1,250 on orders of ₹5,000 and above</span>
                            </div>
                            <div className="flex items-start gap-2 text-sm text-gray-800">
                                <Tag size={16} className="text-green-600 mt-0.5 shrink-0" />
                                <span><span className="font-bold">Bank Offer</span> 5% Cashback on Flipkart Axis Bank Card</span>
                            </div>
                            <div className="flex items-start gap-2 text-sm text-gray-800">
                                <Tag size={16} className="text-green-600 mt-0.5 shrink-0" />
                                <span><span className="font-bold">Special Price</span> Get extra 20% off (price inclusive of cashback/coupon)</span>
                            </div>
                        </div>

                        {/* Delivery */}
                        <div className="flex gap-16 mb-6">
                            <span className="text-gray-500 font-bold text-sm w-24">Delivery</span>
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2 border-b-2 border-primary-600 pb-1 w-[200px]">
                                    <MapPin size={16} className="text-primary-600" />
                                    <input
                                        type="text"
                                        placeholder="Enter Pincode"
                                        value={pincode}
                                        onChange={(e) => setPincode(e.target.value)}
                                        className="outline-none text-sm font-bold text-gray-900 w-full placeholder:font-medium"
                                    />
                                    <button className="text-primary-600 font-bold text-sm">Check</button>
                                </div>
                                <span className="text-sm">Delivery by <span className="font-bold">Tomorrow, 11PM</span> | <span className="text-green-600">Free</span></span>
                            </div>
                        </div>

                        {/* Highlights */}
                        <div className="flex gap-16 mb-8">
                            <span className="text-gray-500 font-bold text-sm w-24">Highlights</span>
                            <ul className="list-disc pl-4 text-sm text-gray-800 space-y-2">
                                <li>Genuine Quality Product</li>
                                <li>1 Year Warranty Available</li>
                                <li>7 Days Replacement Policy</li>
                                <li>Cash on Delivery Available</li>
                            </ul>
                        </div>

                        {/* Seller */}
                        <div className="flex gap-16 mb-8">
                            <span className="text-gray-500 font-bold text-sm w-24">Seller</span>
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-primary-600 font-bold text-sm">SuperComNet</span>
                                    <span className="bg-primary-600 text-white text-[10px] px-1.5 rounded-full">4.9 ★</span>
                                </div>
                                <ul className="list-disc pl-4 text-xs text-gray-500">
                                    <li>7 Days Service Center Replacement/Repair</li>
                                </ul>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="border rounded-sm p-4">
                            <div className="flex items-center justify-between border-b pb-4 mb-4">
                                <h2 className="text-xl font-bold text-gray-900">Product Description</h2>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {product.description || "Experience premium quality with this amazing product. Designed for durability and performance, it meets all your daily needs. Perfect for modern lifestyles."}
                            </p>
                        </div>

                        {/* Specifications Mockup */}
                        <div className="mt-8 border rounded-sm p-4">
                            <div className="flex items-center justify-between border-b pb-4 mb-4">
                                <h2 className="text-xl font-bold text-gray-900">Specifications</h2>
                            </div>
                            <div className="grid grid-cols-1 gap-4 text-sm">
                                <div className="flex border-b pb-2">
                                    <span className="text-gray-500 w-40">In The Box</span>
                                    <span className="text-gray-900">1 Product Unit, User Manual, Warranty Card</span>
                                </div>
                                <div className="flex border-b pb-2">
                                    <span className="text-gray-500 w-40">Color</span>
                                    <span className="text-gray-900">Multicolor</span>
                                </div>
                                <div className="flex border-b pb-2">
                                    <span className="text-gray-500 w-40">Material</span>
                                    <span className="text-gray-900">High Grade Premium</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <ShoppingCart
                isOpen={cartModal.isOpen}
                onClose={cartModal.close}
                cart={cart}
                onUpdateQuantity={() => { }} // Simple cart view used here
                onRemove={() => { }}
                total={total}
            />

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
