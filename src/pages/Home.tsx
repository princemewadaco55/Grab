import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "../supabase";
import type { Product } from "../types";
import { useCart } from "../hooks/useCart";
import { useModal } from "../hooks/useModal";
import { useToast } from "../hooks/useToast";

// Components
import Header from "../components/Header";
import Hero from "../components/Hero";
import CategoryShowcase from "../components/CategoryShowcase";
import ProductCard from "../components/ProductCard";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";
import ToastContainer from "../components/Toast";
import ProductQuickView from "../components/ProductQuickView";
import CategoryBar from "../components/CategoryBar";

export default function Home() {
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const quickViewModal = useModal();
    const navigate = useNavigate();

    // Hooks
    const { addToCart, itemCount } = useCart();
    const cartModal = useModal();
    const { toasts, addToast, removeToast } = useToast();

    const categoryImages: Record<string, string> = {
        'Electronics': '/images/products/electronics.png',
        'Fashion': '/images/products/fashion.png',
        'Groceries': '/images/products/groceries.png',
        'Home & Living': '/images/products/home-living.png',
    };

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        await Promise.all([fetchProducts(), fetchWishlist()]);
        setLoading(false);
    };

    const fetchProducts = async () => {
        const { data } = await supabase.from("products").select("*").order("name");
        if (data) {
            const enhancedProducts = data.map((product) => {
                const category = product.category || ['Electronics', 'Fashion', 'Groceries', 'Home & Living'][Math.floor(Math.random() * 4)];
                return {
                    ...product,
                    rating: product.rating || (4 + Math.random()),
                    reviews: product.reviews || Math.floor(Math.random() * 500) + 50,
                    inStock: product.inStock !== undefined ? product.inStock : Math.random() > 0.1,
                    discount: product.discount || (Math.random() > 0.7 ? Math.floor(Math.random() * 30) + 10 : 0),
                    category,
                    image: product.image || categoryImages[category] || 'https://via.placeholder.com/400x400?text=Product',
                };
            });
            setProducts(enhancedProducts);
        }
    };

    const fetchWishlist = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase.from("wishlist").select("product_id").eq("user_id", user.id);
        if (data) setWishlist(data.map((i) => i.product_id));
    };

    const toggleWishlist = async (productId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return addToast("Please login to manage wishlist", "warning");

        if (wishlist.includes(productId)) {
            await supabase.from("wishlist").delete().eq("product_id", productId).eq("user_id", user.id);
            setWishlist(wishlist.filter((id) => id !== productId));
            addToast("Removed from wishlist", "info");
        } else {
            await supabase.from("wishlist").insert({ product_id: productId, user_id: user.id });
            setWishlist([...wishlist, productId]);
            addToast("Added to wishlist", "success");
        }
    };

    const handleWishlistClick = () => {
        navigate('/wishlist');
    };

    const handleAddToCart = (product: Product) => {
        addToCart(product);
        addToast(`${product.name} added to cart!`, "success");
    };

    const handleQuickView = (product: Product) => {
        setSelectedProduct(product);
        quickViewModal.open();
    };


    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
                    <p className="text-lg font-bold text-gray-900">Loading products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Header
                cartItemCount={itemCount}
                onCartClick={cartModal.open}
                onWishlistClick={handleWishlistClick}
            />

            <CategoryBar />

            <main>
                <Hero />

                {/* Product Grid Section */}
                <section className="py-8 md:py-12 bg-white mb-4 shadow-sm">
                    <div className="container mx-auto px-4">
                        <div className="flex items-end justify-between mb-6">
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold text-gray-900">Trending Now</h2>
                                <p className="text-sm text-gray-500 mt-1">Best deals solely for you</p>
                            </div>
                            <button className="text-primary-600 font-bold text-sm hover:underline">View All</button>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    isWishlisted={wishlist.includes(product.id)}
                                    onToggleWishlist={() => toggleWishlist(product.id)}
                                    onAddToCart={handleAddToCart}
                                    onQuickView={() => handleQuickView(product)}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Categories Section (Secondary) */}
                <div className="bg-white py-8 mb-4 shadow-sm">
                    <CategoryShowcase />
                </div>

                <div className="bg-white py-8 shadow-sm">
                    <Newsletter />
                </div>
            </main>

            <Footer />

            <ProductQuickView
                product={selectedProduct}
                isOpen={quickViewModal.isOpen}
                onClose={quickViewModal.close}
                onAddToCart={handleAddToCart}
            />

            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
