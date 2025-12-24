import { Heart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../types";

interface ProductCardProps {
    product: Product;
    isWishlisted?: boolean;
    onToggleWishlist?: (productId: string) => void;
    onAddToCart?: (product: Product) => void;
    onQuickView?: (product: Product) => void;
}

export default function ProductCard({
    product,
    isWishlisted = false,
    onToggleWishlist,
    onAddToCart: _onAddToCart,
    onQuickView: _onQuickView,
}: ProductCardProps) {
    const discountedPrice = product.discount
        ? product.price * (1 - product.discount / 100)
        : product.price;

    return (
        <article className="group relative bg-white rounded-sm border border-gray-200 transition-all hover:shadow-lg flex flex-col h-full overflow-hidden">
            {/* Wishlist Button (Top Right, Subtle) */}
            <button
                aria-label="Toggle wishlist"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onToggleWishlist?.(product.id);
                }}
                className="absolute top-2 right-2 z-10 p-1.5 text-gray-300 hover:text-gray-400"
            >
                <Heart
                    size={16}
                    className={isWishlisted ? "fill-red-500 text-red-500" : "fill-gray-200"}
                />
            </button>

            {/* Image Section (No padding, centralized) */}
            <Link to={`/product/${product.id}`} className="relative block p-4 h-[200px] flex items-center justify-center">
                <img
                    src={product.image || "https://imgs.search.brave.com/placeholder"}
                    alt={product.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300"
                />

                {/* Out of Stock Overlay */}
                {!product.inStock && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                        <span className="text-gray-500 font-bold text-sm border border-gray-300 px-2 py-1">SOLD OUT</span>
                    </div>
                )}
            </Link>

            {/* Meta Section (Dense) */}
            <div className="p-3 flex flex-col flex-1 gap-1">
                {/* Brand / Category */}
                <p className="text-[10px] bg-gray-100 text-gray-500 font-bold px-1.5 w-fit rounded-[2px] mb-0.5">
                    {product.category || "General"}
                </p>

                {/* Title */}
                <Link to={`/product/${product.id}`} className="block group-hover:text-primary-600 transition-colors">
                    <h3 className="text-sm font-medium text-gray-900 leading-tight line-clamp-2" title={product.name}>
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1 bg-green-600 text-white px-1.5 py-[1px] rounded-[2px] text-[10px] font-bold">
                        <span>{product.rating?.toFixed(1) || "4.2"}</span>
                        <Star size={8} className="fill-white" />
                    </div>
                    <span className="text-xs text-gray-400 font-medium">({product.reviews?.toLocaleString()})</span>
                    {/* Assured Badge Simulator */}
                    <img
                        src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62673a.png"
                        alt="Assured"
                        className="h-4 ml-auto opacity-80 grayscale group-hover:grayscale-0 transition-all"
                    />
                </div>

                {/* Price */}
                <div className="mt-2 flex items-center flex-wrap gap-2">
                    <span className="text-lg font-medium text-gray-900">
                        ₹{discountedPrice.toLocaleString()}
                    </span>
                    {product.discount ? (
                        <>
                            <span className="text-xs text-gray-500 line-through">
                                ₹{product.price.toLocaleString()}
                            </span>
                            <span className="text-xs text-green-600 font-bold">
                                {product.discount}% off
                            </span>
                        </>
                    ) : null}
                </div>

                {/* Size/Free Delivery Nudge */}
                <div className="mt-1 text-[10px] text-gray-500 font-medium">
                    Free delivery
                </div>
            </div>
        </article>
    );
}
