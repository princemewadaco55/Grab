import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { Search, ChevronRight, Home as HomeIcon } from "lucide-react";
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
import CategoryBar from "../components/CategoryBar";

export default function SearchPage() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || "";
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

    useEffect(() => {
        load();
    }, [query]);

    const load = async () => {
        setLoading(true);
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

            // Filter by search query
            const lowercaseQuery = query.toLowerCase();
            let filtered: Product[] = [];

            if (lowercaseQuery === 'deals' || lowercaseQuery === 'deal') {
                // Special "Deals" Mode: Show products with discount > 0, sorted by biggest discount
                filtered = enhancedProducts
                    .filter(p => (p.discount || 0) > 0)
                    .sort((a, b) => (b.discount || 0) - (a.discount || 0));
            } else {
                // Normal Search
                filtered = enhancedProducts.filter(p =>
                    p.name.toLowerCase().includes(lowercaseQuery) ||
                    p.description?.toLowerCase().includes(lowercaseQuery) ||
                    p.category?.toLowerCase().includes(lowercaseQuery)
                );
            }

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
        const success = addToCart(product);

        if (success) {
            addToast(`${product.name} added to cart!`, "success");
        } else {
            addToast(`Failed to add ${product.name} to cart`, "error");
        }
    };

    const handleQuickView = (product: Product) => {
        setSelectedProduct(product);
        quickViewModal.open();
    };

    return (
        <div className="min-h-screen bg-gray-50/50">
            <Header
                cartItemCount={itemCount}
                onCartClick={cartModal.open}
            />

            <CategoryBar />

            <main className="container mx-auto px-4 py-6 md:py-8">
                {/* Breadcrumbs */}
                <nav className="mb-6 flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wide">
                    <Link to="/" className="hover:text-primary-600 transition-colors">
                        <HomeIcon size={14} />
                    </Link>
                    <ChevronRight size={12} />
                    <span className="text-gray-900">Search</span>
                </nav>

                {/* Header */}
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <span className="mb-1 block text-xs font-black uppercase tracking-widest text-primary-500">
                            Search Results
                        </span>
                        <h1 className="text-2xl font-black tracking-tight text-gray-900 md:text-3xl">
                            {query.toLowerCase() === 'deals' ? '🔥 Hot Deals' : (query ? `"${query}"` : 'All Products')}
                        </h1>
                    </div>
                    <p className="text-xs font-bold text-gray-400">
                        {products.length} {products.length === 1 ? 'ITEM' : 'ITEMS'}
                    </p>
                </div>

                {loading ? (
                    <div className="py-20 text-center">
                        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto"></div>
                        <p className="text-sm font-bold text-gray-600">Searching...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-3xl border border-gray-100">
                        <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-300">
                            <Search size={32} />
                        </div>
                        <h3 className="mb-2 text-lg font-bold text-gray-900">No results found</h3>
                        <p className="text-sm text-gray-500 max-w-xs mx-auto mb-6">We couldn't find anything matching "{query}".</p>
                        <Link
                            to="/"
                            className="inline-flex items-center gap-1 text-primary-600 font-bold text-sm uppercase tracking-wide hover:underline"
                        >
                            Back to Home <ChevronRight size={14} />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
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
            </main>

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
