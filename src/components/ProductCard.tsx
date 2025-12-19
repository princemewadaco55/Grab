import { Heart, Eye, Star, Plus } from 'lucide-react';
import type { Product } from '../types';
import { Link } from 'react-router';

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
    onAddToCart,
    onQuickView,
}: ProductCardProps) {
    const discountedPrice = product.discount
        ? product.price * (1 - product.discount / 100)
        : product.price;

    return (
        <div className="group relative bg-white rounded-[2.5rem] border border-gray-100/50 transition-all duration-500 hover:shadow-premium hover:-translate-y-2 flex flex-col h-full overflow-hidden will-change-transform">
            {/* Top Bar: Badges & Wishlist */}
            <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between pointer-events-none">
                <div className="flex flex-col gap-2">
                    {product.discount && (
                        <span className="px-3 py-1.5 rounded-full bg-accent-500/90 backdrop-blur-sm text-white text-[10px] font-black shadow-lg animate-reveal tracking-wide">
                            -{product.discount}%
                        </span>
                    )}
                    {!product.inStock && (
                        <span className="px-3 py-1.5 rounded-full bg-gray-900/90 backdrop-blur-sm text-white text-[10px] font-black shadow-lg tracking-wide">
                            SOLD OUT
                        </span>
                    )}
                </div>
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onToggleWishlist?.(product.id);
                    }}
                    className="pointer-events-auto w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-gray-400 hover:text-red-500 hover:scale-110 active:scale-90 transition-all shadow-sm border border-white/50"
                >
                    <Heart
                        size={18}
                        className={`transition-colors ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
                    />
                </button>
            </div>

            {/* Image Area - Link to Details */}
            <Link to={`/product/${product.id}`} className="relative p-5 pt-8 block">
                <div className="aspect-[4/5] rounded-[2rem] bg-gray-50 overflow-hidden group/img relative">
                    <img
                        src={product.image || 'https://via.placeholder.com/400x500?text=Product'}
                        alt={product.name}
                        className="w-full h-full object-contain p-4 group-hover/img:scale-110 transition-transform duration-700 ease-out will-change-transform"
                    />

                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 bg-gray-900/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px]">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onQuickView?.(product);
                            }}
                            className="w-12 h-12 rounded-2xl bg-white text-gray-900 shadow-xl flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-all duration-500 hover:bg-gray-900 hover:text-white"
                            title="Quick View"
                        >
                            <Eye size={20} />
                        </button>
                    </div>
                </div>
            </Link>

            {/* Product Meta */}
            <div className="px-6 pb-6 pt-2 flex flex-col flex-1">
                <div className="mb-3">
                    <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.2em] mb-2 pl-1">
                        {product.category || 'Collection'}
                    </p>
                    <Link to={`/product/${product.id}`} className="block">
                        <h3
                            className="text-lg font-bold text-gray-900 line-clamp-2 leading-tight group-hover:text-primary-600 transition-colors"
                            title={product.name}
                        >
                            {product.name}
                        </h3>
                    </Link>
                </div>

                <div className="mt-auto">
                    <div className="flex items-center gap-1.5 mb-5 pl-0.5">
                        <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(i => (
                                <Star
                                    key={i}
                                    size={12}
                                    className={i <= (product.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}
                                />
                            ))}
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 translate-y-[1px]">
                            ({product.reviews || 0})
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                            {product.discount && (
                                <span className="text-xs text-gray-400 line-through font-bold ml-1">
                                    ₹{product.price.toLocaleString()}
                                </span>
                            )}
                            <span className="text-2xl font-black text-gray-900 tracking-tight">
                                ₹{discountedPrice.toLocaleString()}
                            </span>
                        </div>

                        <button
                            onClick={() => onAddToCart?.(product)}
                            disabled={!product.inStock}
                            className="relative group/add w-12 h-12 rounded-2xl bg-gray-900 text-white flex items-center justify-center overflow-hidden transition-all hover:bg-primary-600 active:scale-95 disabled:opacity-30 disabled:grayscale shadow-lg hover:shadow-primary-500/30"
                            title="Add to Cart"
                        >
                            <div className="absolute inset-0 bg-primary-500 translate-y-full group-hover/add:translate-y-0 transition-transform duration-300"></div>
                            <Plus size={20} className="relative z-10" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

