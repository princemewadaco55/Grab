import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { supabase } from "../supabase";
import type { Product } from "../types";
import { useCart } from "../hooks/useCart";
import { useModal } from "../hooks/useModal";
import { useToast } from "../hooks/useToast";

// Components
import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import ShoppingCart from "../components/ShoppingCart";
import Footer from "../components/Footer";
import ToastContainer from "../components/Toast";
import ProductQuickView from "../components/ProductQuickView";
import { ChevronRight, Home as HomeIcon } from "lucide-react";

export default function CategoryPage() {
    const { categoryName } = useParams<{ categoryName: string }>();
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const quickViewModal = useModal();

    const { cart, addToCart, updateQuantity, removeFromCart, total, itemCount } = useCart();
    const cartModal = useModal();
    const { toasts, addToast, removeToast } = useToast();

    const categoryImages: Record<string, string> = {
        'Electronics': '/images/products/electronics.png',
        'Fashion': '/images/products/fashion.png',
        'Groceries': '/images/products/groceries.png',
        'Home & Living': '/images/products/home-living.png',
    };

    // Normalize category name from URL (e.g., 'home-living' to 'Home & Living')
    const formattedCategory = categoryName
        ? categoryName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        : '';

    // Special case for &
    const displayCategory = formattedCategory === 'Home Living' ? 'Home & Living' : formattedCategory;

    useEffect(() => {
        load();
    }, [categoryName]);

    const load = async () => {
        setLoading(true);
        await Promise.all([fetchProducts(), fetchWishlist()]);
        setLoading(false);
    };

    const fetchProducts = async () => {
        const { data } = await supabase.from("products").select("*");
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

            // Filter by category
            const filtered = enhancedProducts.filter(p =>
                p.category?.toLowerCase() === displayCategory.toLowerCase() ||
                (displayCategory === 'Electronics' && p.category === 'Electronics') ||
                (displayCategory === 'Fashion' && p.category === 'Fashion') ||
                (displayCategory === 'Groceries' && p.category === 'Groceries') ||
                (displayCategory === 'Home & Living' && p.category === 'Home & Living')
            );

            setProducts(filtered);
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

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-mesh">
                <div className="text-center">
                    <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto shadow-glow"></div>
                    <p className="text-lg font-bold text-primary-900">Loading {displayCategory}...</p>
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

            {/* Breadcrumbs */}
            <div className="bg-white border-b border-gray-100/50">
                <div className="mx-auto max-w-7xl px-6 py-4">
                    <nav className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400">
                        <Link to="/" className="flex items-center gap-1 transition-colors hover:text-primary-600">
                            <HomeIcon size={14} />
                            <span>Home</span>
                        </Link>
                        <ChevronRight size={12} className="text-gray-300" />
                        <span className="text-primary-600">{displayCategory}</span>
                    </nav>
                </div>
            </div>

            {/* Category Hero */}
            <section className="bg-mesh border-b border-gray-100/50 py-16 text-gray-900 md:py-24">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="max-w-2xl">
                        <span className="mb-4 block text-xs font-black uppercase tracking-widest text-primary-500">
                            Premium Collection
                        </span>
                        <h1 className="mb-6 text-5xl font-black tracking-tight md:text-7xl leading-tight">
                            {displayCategory}
                        </h1>
                        <p className="text-lg text-gray-600 leading-relaxed font-medium">
                            Discover our premium selection of {displayCategory.toLowerCase()} products.
                            High quality, great prices, and fast delivery.
                        </p>
                    </div>
                </div>
            </section>

            {/* Products Grid */}
            <section className="py-16 md:py-28">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="mb-12 flex items-center justify-between">
                        <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">
                            Explore {displayCategory}
                        </h2>
                        <p className="text-sm font-bold text-gray-400">
                            {products.length} PRODUCTS FOUND
                        </p>
                    </div>

                    {products.length === 0 ? (
                        <div className="py-32 text-center bg-white rounded-[40px] shadow-sm border border-gray-100/50">
                            <p className="text-lg font-bold text-gray-400">No products found in this category yet.</p>
                            <Link to="/" className="mt-6 inline-block text-primary-600 font-black text-sm uppercase tracking-widest hover:underline">
                                Back to Home
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {products.map((product) => (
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
