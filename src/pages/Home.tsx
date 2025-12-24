import { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import type { Product } from "../types";
import { useCart } from "../hooks/useCart";
import { useModal } from "../hooks/useModal";
import { useToast } from "../hooks/useToast";
import { SlidersHorizontal } from "lucide-react";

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
import ProductFilters from "../components/ProductFilters";

export default function Home() {
    const [products, setProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Filter State
    const [filters, setFilters] = useState({
        priceRange: [0, 200000] as [number, number],
        categories: [] as string[],
        minRating: 0,
        inStockOnly: false,
        sortBy: 'featured' as 'featured' | 'price-asc' | 'price-desc' | 'rating'
    });

    const quickViewModal = useModal();
    const navigate = useNavigate();

    const { addToCart, itemCount } = useCart();
    const { toasts, addToast, removeToast } = useToast();

    // Prevent random data from changing every render
    const seededRef = useRef(false);

    const categoryImages: Record<string, string> = {
        Electronics: "https://images.unsplash.com/photo-1498049860654-af5a5a56a7bb?w=800&q=80",
        Fashion: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80",
        Groceries: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80",
        "Home & Living": "https://images.unsplash.com/photo-1616486338812-3dadae4b4f9d?w=800&q=80",
    };

    useEffect(() => {
        init();
    }, []);

    const init = async () => {
        await Promise.all([fetchProducts(), fetchWishlist()]);
        setLoading(false);
    };

    const fetchProducts = async () => {
        const { data } = await supabase
            .from("products")
            .select("*")
            .order("name");

        if (!data) return;

        // Seed random values ONCE
        if (!seededRef.current) {
            seededRef.current = true;
        }

        const enhanced = data.map((product) => {
            const category =
                product.category ||
                ["Electronics", "Fashion", "Groceries", "Home & Living"][
                Math.floor(Math.random() * 4)
                ];

            return {
                ...product,
                rating: product.rating ?? 4.5,
                reviews: product.reviews ?? 120,
                inStock: product.inStock ?? true,
                discount: product.discount ?? 0,
                price: Number(product.price), // Ensure number
                category,
                image:
                    product.image ||
                    categoryImages[category] ||
                    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80",
            };
        });

        setProducts(enhanced);
    };

    const fetchWishlist = async () => {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data } = await supabase
            .from("wishlist")
            .select("product_id")
            .eq("user_id", user.id);

        if (data) setWishlist(data.map((i) => i.product_id));
    };

    const toggleWishlist = async (productId: string) => {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            addToast("Please login to manage wishlist", "warning");
            return;
        }

        if (wishlist.includes(productId)) {
            await supabase
                .from("wishlist")
                .delete()
                .eq("product_id", productId)
                .eq("user_id", user.id);

            setWishlist((prev) => prev.filter((id) => id !== productId));
            addToast("Removed from wishlist", "info");
        } else {
            await supabase
                .from("wishlist")
                .insert({ product_id: productId, user_id: user.id });

            setWishlist((prev) => [...prev, productId]);
            addToast("Added to wishlist", "success");
        }
    };

    const handleAddToCart = (product: Product) => {
        const success = addToCart(product);

        if (success) {
            addToast(`${product.name} added to cart`, "success");
        } else {
            addToast(`Failed to add ${product.name} to cart`, "error");
        }
    };

    const handleQuickView = (product: Product) => {
        setSelectedProduct(product);
        quickViewModal.open();
    };

    // Filter Logic
    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Filter by Price
        result = result.filter(
            p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
        );

        // Filter by Category
        if (filters.categories.length > 0) {
            result = result.filter(p => filters.categories.includes(p.category || ''));
        }

        // Filter by Rating
        if (filters.minRating > 0) {
            result = result.filter(p => (p.rating || 0) >= filters.minRating);
        }

        // Filter by Stock
        if (filters.inStockOnly) {
            result = result.filter(p => p.inStock);
        }

        // Sort
        if (filters.sortBy === 'price-asc') {
            result.sort((a, b) => a.price - b.price);
        } else if (filters.sortBy === 'price-desc') {
            result.sort((a, b) => b.price - a.price);
        } else if (filters.sortBy === 'rating') {
            result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }

        return result;
    }, [products, filters]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 mx-auto" />
                    <p className="text-lg font-bold text-gray-900">
                        Loading products...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f2f4]">
            <Header
                cartItemCount={itemCount}
                onWishlistClick={() => navigate("/wishlist")}
            />

            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            <CategoryBar />

            <main>
                <Hero />

                {/* Main Shop Section with Sidebar */}
                <section className="py-12 md:py-20 bg-white mb-6 shadow-sm" id="shop">
                    <div className="container mx-auto px-4">
                        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-10">

                            {/* Desktop Sidebar / Mobile Drawer */}
                            <ProductFilters
                                isOpen={isFilterOpen}
                                onClose={() => setIsFilterOpen(false)}
                                filters={filters}
                                setFilters={setFilters}
                            />

                            {/* Product Product Grid */}
                            <div className="flex-1">
                                {/* Header & Mobile Filter Toggle */}
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
                                            Trending Now
                                        </h2>
                                        <p className="text-sm text-gray-500 mt-2 font-medium">
                                            {filteredProducts.length} items found
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setIsFilterOpen(true)}
                                        className="lg:hidden flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform"
                                    >
                                        <SlidersHorizontal size={16} />
                                        Filters
                                    </button>
                                </div>

                                {filteredProducts.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-24 text-center bg-gray-50 rounded-[2rem]">
                                        <p className="font-bold text-gray-900 text-xl mb-2">No products found</p>
                                        <p className="text-gray-500 mb-6">Try adjusting your filters to see more results</p>
                                        <button
                                            onClick={() => setFilters({
                                                priceRange: [0, 200000],
                                                categories: [],
                                                minRating: 0,
                                                inStockOnly: false,
                                                sortBy: 'featured'
                                            })}
                                            className="text-primary-600 font-black text-sm uppercase tracking-widest hover:underline"
                                        >
                                            Clear all filters
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                                        {filteredProducts.map((product) => (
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
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <div className="bg-white py-16 mb-6 shadow-sm">
                    <CategoryShowcase />
                </div>

                <div className="bg-white py-16 shadow-sm">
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
