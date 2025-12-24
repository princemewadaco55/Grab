import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../supabase";
import type { Product } from "../types";
import { useCart } from "../hooks/useCart";
import { useModal } from "../hooks/useModal";
import { useToast } from "../hooks/useToast";

// Components
import Header from "../components/Header";
import ShoppingCart from "../components/ShoppingCart";
import Footer from "../components/Footer";
import ToastContainer from "../components/Toast";
import ProductQuickView from "../components/ProductQuickView";
import { ChevronRight, ChevronDown, Star, Heart, X, SlidersHorizontal } from "lucide-react";

export default function CategoryPage() {
    const { category: categoryName } = useParams<{ category: string }>();
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const quickViewModal = useModal();

    // Filter states
    const [sortBy, setSortBy] = useState("relevance");
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000000]);
    const [selectedRating, setSelectedRating] = useState<number | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [discountFilter, setDiscountFilter] = useState<number | null>(null);

    const { cart, addToCart, updateQuantity, removeFromCart, total, itemCount } = useCart();
    const cartModal = useModal();
    const { toasts, addToast, removeToast } = useToast();

    const categoryImages: Record<string, string> = {
        'Electronics': 'https://images.unsplash.com/photo-1498049860654-af5a5a56a7bb?w=800&q=80',
        'Fashion': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80',
        'Groceries': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80',
        'Home & Living': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4f9d?w=800&q=80',
    };

    // Normalize category name from URL for display
    const formattedCategory = categoryName
        ? categoryName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        : '';
    const displayCategory = formattedCategory === 'Home Living' ? 'Home & Living' : formattedCategory;

    useEffect(() => {
        load();
    }, [categoryName]);

    useEffect(() => {
        applyFilters();
    }, [products, sortBy, priceRange, selectedRating, inStockOnly, discountFilter]);

    const applyFilters = () => {
        let result = [...products];

        // Only apply price filter if explicitly set (not default)
        if (priceRange[0] > 0 || priceRange[1] < 10000000) {
            result = result.filter(p => {
                const price = Number(p.price) || 0;
                return price >= priceRange[0] && price <= priceRange[1];
            });
        }

        if (selectedRating) result = result.filter(p => (p.rating || 0) >= selectedRating);
        if (inStockOnly) result = result.filter(p => p.inStock);
        if (discountFilter) result = result.filter(p => (p.discount || 0) >= discountFilter);

        switch (sortBy) {
            case "price_low": result.sort((a, b) => a.price - b.price); break;
            case "price_high": result.sort((a, b) => b.price - a.price); break;
            case "rating": result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
            case "discount": result.sort((a, b) => (b.discount || 0) - (a.discount || 0)); break;
        }
        setFilteredProducts(result);
    };

    const clearAllFilters = () => {
        setPriceRange([0, 10000000]);
        setSelectedRating(null);
        setInStockOnly(false);
        setDiscountFilter(null);
        setSortBy("relevance");
    };

    const load = async () => {
        setLoading(true);
        await Promise.all([fetchProducts(), fetchWishlist()]);
        setLoading(false);
    };

    const fetchProducts = async () => {
        const slugToCategoryMap: Record<string, string[]> = {
            'electronics': ['Electronics', 'electronics', 'Mobiles', 'mobiles', 'Mobile', 'Phone', 'Laptop', 'laptop'],
            'fashion': ['Fashion', 'fashion', 'Clothing', 'clothing', 'Shoes', 'shoes', 'Apparel'],
            'groceries': ['Groceries', 'groceries', 'Grocery', 'grocery', 'Food', 'food'],
            'home-living': ['Home & Living', 'home & living', 'Home', 'home', 'Living', 'Furniture'],
            'sports-fitness': ['Sports', 'sports', 'Sports & Fitness', 'sports & fitness', 'Fitness', 'fitness'],
            'books-media': ['Books', 'books', 'Books & Media', 'Media', 'media'],
            'gaming': ['Gaming', 'gaming', 'Toys', 'toys', 'Games', 'games', 'Toy'],
            'gifts': ['Gifts', 'gifts', 'Gift Items', 'Gift'],
        };

        const currentSlug = categoryName?.toLowerCase() || '';
        const validCategories = slugToCategoryMap[currentSlug] || [];

        const { data } = await supabase.from("products").select("*");
        if (data) {
            const defaultCategories = ['Electronics', 'Fashion', 'Groceries', 'Home & Living'];
            const enhancedProducts = data.map((product, index) => {
                const category = product.category || defaultCategories[index % defaultCategories.length];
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

            let filtered = enhancedProducts;
            if (validCategories.length > 0) {
                filtered = enhancedProducts.filter(p => {
                    const productCategory = (p.category || '').toLowerCase();
                    return validCategories.some(cat => {
                        const catLower = cat.toLowerCase();
                        return productCategory === catLower || productCategory.startsWith(catLower) || catLower.startsWith(productCategory);
                    });
                });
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
        if (success) addToast(`${product.name} added to cart!`, "success");
        else addToast(`Failed to add ${product.name} to cart`, "error");
    };

    const handleQuickView = (product: Product) => {
        setSelectedProduct(product);
        quickViewModal.open();
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#f1f3f6]">
                <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#2874f0] border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f1f3f6]">
            <Header cartItemCount={itemCount} onCartClick={cartModal.open} />

            {/* Spacer for fixed header */}
            <div className="h-[72px]" />

            {/* Breadcrumbs - Flipkart style with proper padding */}
            <div className="bg-white shadow-sm">
                <div className="max-w-[1380px] mx-auto px-[10px]">
                    <nav className="flex items-center gap-1.5 py-3 text-[12px]">
                        <Link to="/" className="text-[#878787] hover:text-[#2874f0] transition-colors">Home</Link>
                        <ChevronRight size={14} className="text-[#878787]" />
                        <span className="text-[#878787]">{displayCategory}</span>
                    </nav>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-[1380px] mx-auto px-[10px] py-[10px]">
                <div className="flex gap-[10px]">

                    {/* Left Sidebar - Filters */}
                    <aside className="hidden lg:block w-[280px] flex-shrink-0">
                        <div className="bg-white shadow-sm sticky top-[82px]">
                            {/* Filters Header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-[#f0f0f0]">
                                <span className="text-[18px] font-medium text-[#282c3f]">Filters</span>
                                <button onClick={clearAllFilters} className="text-[14px] font-medium text-[#2874f0] uppercase">
                                    Clear All
                                </button>
                            </div>

                            {/* Price Filter */}
                            <div className="border-b border-[#f0f0f0]">
                                <div className="flex items-center justify-between px-4 py-3 cursor-pointer">
                                    <span className="text-[12px] font-semibold text-[#282c3f] uppercase tracking-wide">Price</span>
                                    <ChevronDown size={16} className="text-[#878787]" />
                                </div>
                                <div className="px-4 pb-4 space-y-3">
                                    {[
                                        { label: "Under ₹500", range: [0, 500] },
                                        { label: "₹500 - ₹1,000", range: [500, 1000] },
                                        { label: "₹1,000 - ₹5,000", range: [1000, 5000] },
                                        { label: "₹5,000 - ₹10,000", range: [5000, 10000] },
                                        { label: "Over ₹10,000", range: [10000, 100000] },
                                    ].map((item) => (
                                        <label key={item.label} className="flex items-center gap-3 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={priceRange[0] === item.range[0] && priceRange[1] === item.range[1]}
                                                onChange={() => setPriceRange(
                                                    priceRange[0] === item.range[0] ? [0, 100000] : item.range as [number, number]
                                                )}
                                                className="w-[18px] h-[18px] rounded border-2 border-[#c2c2c2] text-[#2874f0] focus:ring-0 focus:ring-offset-0"
                                            />
                                            <span className="text-[14px] text-[#282c3f] group-hover:text-[#2874f0]">{item.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Customer Ratings Filter */}
                            <div className="border-b border-[#f0f0f0]">
                                <div className="flex items-center justify-between px-4 py-3 cursor-pointer">
                                    <span className="text-[12px] font-semibold text-[#282c3f] uppercase tracking-wide">Customer Ratings</span>
                                    <ChevronDown size={16} className="text-[#878787]" />
                                </div>
                                <div className="px-4 pb-4 space-y-3">
                                    {[4, 3, 2, 1].map((rating) => (
                                        <label key={rating} className="flex items-center gap-3 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={selectedRating === rating}
                                                onChange={() => setSelectedRating(selectedRating === rating ? null : rating)}
                                                className="w-[18px] h-[18px] rounded border-2 border-[#c2c2c2] text-[#2874f0] focus:ring-0 focus:ring-offset-0"
                                            />
                                            <span className="flex items-center gap-1 text-[14px] text-[#282c3f] group-hover:text-[#2874f0]">
                                                {rating}<Star size={12} fill="#388e3c" stroke="none" className="ml-0.5" />& above
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Discount Filter */}
                            <div className="border-b border-[#f0f0f0]">
                                <div className="flex items-center justify-between px-4 py-3 cursor-pointer">
                                    <span className="text-[12px] font-semibold text-[#282c3f] uppercase tracking-wide">Discount</span>
                                    <ChevronDown size={16} className="text-[#878787]" />
                                </div>
                                <div className="px-4 pb-4 space-y-3">
                                    {[10, 20, 30, 40, 50].map((discount) => (
                                        <label key={discount} className="flex items-center gap-3 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={discountFilter === discount}
                                                onChange={() => setDiscountFilter(discountFilter === discount ? null : discount)}
                                                className="w-[18px] h-[18px] rounded border-2 border-[#c2c2c2] text-[#2874f0] focus:ring-0 focus:ring-offset-0"
                                            />
                                            <span className="text-[14px] text-[#282c3f] group-hover:text-[#2874f0]">{discount}% or more</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Availability Filter */}
                            <div>
                                <div className="flex items-center justify-between px-4 py-3 cursor-pointer">
                                    <span className="text-[12px] font-semibold text-[#282c3f] uppercase tracking-wide">Availability</span>
                                    <ChevronDown size={16} className="text-[#878787]" />
                                </div>
                                <div className="px-4 pb-4">
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={inStockOnly}
                                            onChange={() => setInStockOnly(!inStockOnly)}
                                            className="w-[18px] h-[18px] rounded border-2 border-[#c2c2c2] text-[#2874f0] focus:ring-0 focus:ring-offset-0"
                                        />
                                        <span className="text-[14px] text-[#282c3f] group-hover:text-[#2874f0]">Exclude Out of Stock</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Mobile Filter Button */}
                    <button
                        onClick={() => setShowFilters(true)}
                        className="lg:hidden fixed bottom-6 left-6 z-40 bg-[#2874f0] text-white px-5 py-3 rounded-full shadow-lg flex items-center gap-2"
                    >
                        <SlidersHorizontal size={18} />
                        <span className="font-medium text-[14px]">Filters</span>
                    </button>

                    {/* Mobile Filter Drawer */}
                    {showFilters && (
                        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
                            <div className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-white overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                                <div className="sticky top-0 bg-white border-b border-[#f0f0f0] p-4 flex items-center justify-between">
                                    <span className="text-[18px] font-medium text-[#282c3f]">Filters</span>
                                    <button onClick={() => setShowFilters(false)}><X size={24} className="text-[#878787]" /></button>
                                </div>
                                {/* Mobile filters content - simplified for brevity */}
                                <div className="p-4">
                                    <p className="text-sm text-gray-500">Filter options available on desktop</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Right Content - Products */}
                    <div className="flex-1 min-w-0">
                        {/* Sort Bar - Flipkart Style */}
                        <div className="bg-white shadow-sm mb-3 rounded-sm">
                            {/* Category Header */}
                            <div className="px-5 py-4 border-b border-[#e0e0e0]">
                                <h1 className="text-[20px] font-semibold text-[#212121] leading-tight">{displayCategory}</h1>
                                <p className="text-[13px] text-[#878787] mt-1">
                                    Showing 1 – {filteredProducts.length} products of {products.length} products
                                </p>
                            </div>

                            {/* Sort Options */}
                            <div className="flex items-center px-5 border-b border-[#e0e0e0]">
                                <span className="text-[13px] font-semibold text-[#212121] uppercase tracking-wider py-4 mr-8">Sort By</span>
                                <div className="flex items-center">
                                    {[
                                        { value: "relevance", label: "Relevance" },
                                        { value: "price_low", label: "Price -- Low to High" },
                                        { value: "price_high", label: "Price -- High to Low" },
                                        { value: "rating", label: "Ratings" },
                                    ].map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => setSortBy(option.value)}
                                            className={`relative text-[14px] px-5 py-4 transition-colors whitespace-nowrap ${sortBy === option.value
                                                ? "text-[#2874f0] font-semibold"
                                                : "text-[#212121] font-medium hover:text-[#2874f0]"
                                                }`}
                                        >
                                            {option.label}
                                            {sortBy === option.value && (
                                                <span className="absolute bottom-0 left-2 right-2 h-[3px] bg-[#2874f0] rounded-t" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Products List - Flipkart Style */}
                        {filteredProducts.length === 0 ? (
                            <div className="bg-white shadow-sm py-16 text-center">
                                <img src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/error-no-search-results_2353c5.png" alt="No results" className="h-32 mx-auto mb-4" />
                                <p className="text-[18px] font-medium text-[#282c3f] mb-2">No products found</p>
                                <p className="text-[14px] text-[#878787] mb-4">Try adjusting your filters</p>
                                <button onClick={clearAllFilters} className="text-[#2874f0] font-semibold hover:underline">Clear all filters</button>
                            </div>
                        ) : (
                            <div className="bg-white shadow-sm">
                                {filteredProducts.map((product, index) => (
                                    <Link
                                        key={product.id}
                                        to={`/product/${product.id}`}
                                        className={`flex gap-6 p-6 hover:shadow-[0_2px_9px_0_rgba(0,0,0,.1)] relative group ${index !== 0 ? 'border-t border-[#f0f0f0]' : ''
                                            }`}
                                    >
                                        {/* Product Image */}
                                        <div className="w-[200px] h-[200px] flex-shrink-0 flex items-center justify-center">
                                            <img
                                                src={product.image || undefined}
                                                alt={product.name}
                                                className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex-1 min-w-0 py-1">
                                            {/* Title */}
                                            <h3 className="text-[16px] text-[#212121] mb-2 line-clamp-1 group-hover:text-[#2874f0] transition-colors">
                                                {product.name}
                                            </h3>

                                            {/* Rating */}
                                            <div className="flex items-center gap-2 mb-3">
                                                <span className="inline-flex items-center gap-1 bg-[#388e3c] text-white text-[12px] font-semibold px-1.5 py-0.5 rounded">
                                                    {(product.rating || 4.5).toFixed(1)}
                                                    <Star size={10} fill="currentColor" strokeWidth={0} />
                                                </span>
                                                <span className="text-[14px] text-[#878787] font-medium">
                                                    ({product.reviews?.toLocaleString()} Reviews)
                                                </span>
                                            </div>

                                            {/* Price */}
                                            <div className="flex items-baseline gap-3 mb-3">
                                                <span className="text-[24px] font-medium text-[#212121]">
                                                    ₹{product.price.toLocaleString()}
                                                </span>
                                                {(product.discount || 0) > 0 && (
                                                    <>
                                                        <span className="text-[16px] text-[#878787] line-through">
                                                            ₹{Math.round(product.price / (1 - (product.discount || 0) / 100)).toLocaleString()}
                                                        </span>
                                                        <span className="text-[14px] font-medium text-[#388e3c]">
                                                            {product.discount}% off
                                                        </span>
                                                    </>
                                                )}
                                            </div>

                                            {/* Features */}
                                            <ul className="space-y-1 text-[14px] text-[#212121]">
                                                <li className="flex items-start gap-2">
                                                    <span className="text-[#878787] mt-0.5">•</span>
                                                    <span>Free Delivery</span>
                                                </li>
                                                {product.inStock ? (
                                                    <li className="flex items-start gap-2">
                                                        <span className="text-[#878787] mt-0.5">•</span>
                                                        <span className="text-[#388e3c]">In Stock</span>
                                                    </li>
                                                ) : (
                                                    <li className="flex items-start gap-2">
                                                        <span className="text-[#878787] mt-0.5">•</span>
                                                        <span className="text-red-500">Out of Stock</span>
                                                    </li>
                                                )}
                                            </ul>
                                        </div>

                                        {/* Wishlist Button */}
                                        <button
                                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product.id); }}
                                            className="absolute top-4 right-4 p-2"
                                        >
                                            <Heart
                                                size={20}
                                                fill={wishlist.includes(product.id) ? "#ff4343" : "none"}
                                                stroke={wishlist.includes(product.id) ? "#ff4343" : "#878787"}
                                                strokeWidth={2}
                                            />
                                        </button>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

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
