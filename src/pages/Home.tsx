import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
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
import ShoppingCart from "../components/ShoppingCart";
import Testimonials from "../components/Testimonials";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";
import ToastContainer from "../components/Toast";
import ProductQuickView from "../components/ProductQuickView";

export default function Home() {
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const quickViewModal = useModal();

    // Hooks
    const { cart, addToCart, updateQuantity, removeFromCart, total, itemCount } = useCart();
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

    const handleAddToCart = (product: Product) => {
        addToCart(product);
        addToast(`${product.name} added to cart!`, "success");
    };

    const handleQuickView = (product: Product) => {
        setSelectedProduct(product);
        quickViewModal.open();
    };

    // Filter products
    const filteredProducts = products.filter((p) => {
        const matchesCategory = !selectedCategory || p.category === selectedCategory;
        return matchesCategory;
    });

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-mesh">
                <div className="text-center">
                    <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto shadow-glow"></div>
                    <p className="text-lg font-bold text-primary-900">Loading grabbing products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50">
            <Header
                cartItemCount={itemCount}
                onCartClick={cartModal.open}
            />

            <Hero />

            <CategoryShowcase />

            <section className="py-20 md:py-32">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <span className="mb-2 block text-sm font-black uppercase tracking-widest text-primary-500">
                                Curated Selection
                            </span>
                            <h2 className="text-4xl font-black tracking-tight text-gray-900 md:text-5xl">
                                {selectedCategory ? `${selectedCategory}` : 'Featured Excellence'}
                            </h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <p className="text-sm font-bold text-gray-400">
                                {filteredProducts.length} PRODUCTS FOUND
                            </p>
                            {selectedCategory && (
                                <button
                                    onClick={() => {
                                        setSelectedCategory(null);
                                    }}
                                    className="rounded-xl bg-white px-6 py-3 text-xs font-black text-gray-700 shadow-sm border border-gray-100 transition-all hover:bg-gray-50 hover:shadow-md active:scale-95"
                                >
                                    CLEAR FILTER
                                </button>
                            )}
                        </div>
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div className="py-32 text-center bg-white rounded-[40px] shadow-sm border border-gray-100/50 animate-fade-in">
                            <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-gray-50 flex items-center justify-center text-gray-300">
                                <Search size={40} />
                            </div>
                            <h3 className="mb-2 text-xl font-bold text-gray-900">No results found</h3>
                            <p className="text-gray-500 max-w-xs mx-auto">We couldn't find what you're looking for. Try another search or browse categories.</p>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    isWishlisted={wishlist.includes(product.id)}
                                    onToggleWishlist={toggleWishlist}
                                    onAddToCart={handleAddToCart}
                                    onQuickView={handleQuickView}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <Testimonials />
            <Newsletter />
            <Footer />

            <ShoppingCart
                isOpen={cartModal.isOpen}
                onClose={cartModal.close}
                cart={cart}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                total={total}
            />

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

