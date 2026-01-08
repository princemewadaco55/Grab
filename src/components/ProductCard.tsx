import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
    product: Product;
    isWishlisted?: boolean;
    onWishlistToggle?: (productId: string) => void;
    onAddToCart?: (product: Product) => void;
}

export default function ProductCard({
    product,
    isWishlisted = false,
    onWishlistToggle,
    onAddToCart,
}: ProductCardProps) {
    const discountedPrice = product.discount
        ? product.price * (1 - product.discount / 100)
        : product.price;

    const savings = product.price - discountedPrice;

    return (
        <div className="bg-white rounded-2xl overflow-hidden group border border-gray-100 transition-all duration-200 hover:shadow-xl hover:border-primary-200 hover:-translate-y-1">
            {/* Image */}
            <div className="relative aspect-square bg-gray-50 overflow-hidden">
                <Link to={`/product/${product.id}`}>
                    <img
                        src={product.image || 'https://via.placeholder.com/300'}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                </Link>

                {/* Discount Badge - Rounded to match design */}
                {product.discount && product.discount > 0 && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-lg shadow-md">
                        {product.discount}% OFF
                    </div>
                )}

                {/* Wishlist Button */}
                <button
                    onClick={() => onWishlistToggle?.(product.id)}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-lg ${isWishlisted
                            ? 'bg-red-500 text-white scale-110'
                            : 'bg-white text-gray-400 hover:text-red-500 hover:scale-110'
                        }`}
                    title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
            </div>

            {/* Content - More padding */}
            <div className="p-4 sm:p-5">
                {/* Category */}
                <p className="text-xs font-semibold text-primary-600 uppercase tracking-wider mb-2">
                    {product.category}
                </p>

                {/* Name */}
                <Link to={`/product/${product.id}`}>
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base leading-snug line-clamp-2 hover:text-primary-600 transition-colors min-h-[2.75rem] sm:min-h-[3rem] mb-3">
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                {product.rating && (
                    <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-1 px-2 py-1 bg-green-50 border border-green-200 rounded-lg">
                            <Star className="w-3.5 h-3.5 fill-green-600 text-green-600" />
                            <span className="text-xs font-bold text-green-700">{product.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-xs text-gray-400">({Math.floor(Math.random() * 500) + 50} reviews)</span>
                    </div>
                )}

                {/* Price */}
                <div className="mb-4">
                    <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-lg sm:text-xl font-bold text-gray-900">
                            ₹{discountedPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </span>
                        {product.discount && product.discount > 0 && (
                            <span className="text-sm text-gray-400 line-through">
                                ₹{product.price.toLocaleString('en-IN')}
                            </span>
                        )}
                    </div>
                    {savings > 0 && (
                        <p className="text-xs font-semibold text-green-600 mt-1">
                            You save ₹{savings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                    )}
                </div>

                {/* Add to Cart Button */}
                <button
                    onClick={() => onAddToCart?.(product)}
                    className="w-full py-3 bg-gradient-to-r from-accent-500 to-accent-600 text-white text-sm font-bold rounded-xl hover:from-accent-600 hover:to-accent-700 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                    <ShoppingCart className="w-4 h-4" />
                    Add to Cart
                </button>
            </div>
        </div>
    );
}
