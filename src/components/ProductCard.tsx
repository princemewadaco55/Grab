import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import type { Product } from '../types';

interface ProductCardProps {
    product: Product;
    isWishlisted?: boolean;
    onWishlistToggle?: (productId: string) => void;
    onAddToCart?: (e: React.MouseEvent, product: Product) => void;
    onQuickView?: (product: Product) => void;
}

export default function ProductCard({
    product,
    isWishlisted = false,
    onWishlistToggle,
    onAddToCart,
    onQuickView,
}: ProductCardProps) {
    const discountedPrice = product.discount
        ? product.price * (1 - product.discount / 100)
        : product.price;

    return (
        <div className="group relative bg-white rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-blue-900/10 transition-all duration-500 hover:-translate-y-2 h-full flex flex-col border border-gray-300">
            {/* Image Container */}
            <div className="relative aspect-[4/5] overflow-hidden bg-slate-100">
                <Link to={`/product/${product.id}`} className="block w-full h-full">
                    <img
                        src={product.image || ''}
                        alt={product.name}
                        className="w-full h-full object-cover object-center transform group-hover:scale-110 transition-transform duration-700 ease-in-out"
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </Link>

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                    {product.discount && product.discount > 0 && (
                        <div className="bg-white/90 backdrop-blur-md text-red-600 text-[11px] font-black px-3 py-1.5 rounded-full shadow-sm tracking-wider uppercase">
                            {product.discount}% OFF
                        </div>
                    )}
                </div>

                {/* Floating Actions */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 z-10 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ease-out">
                    {/* Wishlist */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onWishlistToggle?.(product.id);
                        }}
                        className={`
                            p-3 rounded-full shadow-lg backdrop-blur-md transition-all duration-300
                            ${isWishlisted
                                ? 'bg-rose-500 text-white'
                                : 'bg-white/90 text-slate-500 hover:text-white hover:bg-rose-500'}
                        `}
                        title="Add to Wishlist"
                    >
                        <Heart size={18} className={isWishlisted ? 'fill-current' : ''} />
                    </button>

                    {/* Quick View */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onQuickView?.(product);
                        }}
                        className="p-3 rounded-full bg-white/90 shadow-lg backdrop-blur-md text-slate-500 hover:text-white hover:bg-blue-600 transition-all duration-300 delay-75"
                        title="Quick View"
                    >
                        <Eye size={18} />
                    </button>
                </div>

                {/* 'Quick Add' Overlay Button (Mobile Friendly or specific interaction) */}
                <div className="absolute bottom-4 left-4 right-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out z-10">
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            onAddToCart?.(e, product);
                        }}
                        className="w-full bg-white/95 backdrop-blur-xl text-slate-900 font-bold py-3.5 rounded-2xl shadow-xl flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all duration-300"
                    >
                        <ShoppingBag size={18} />
                        Add to Cart
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 flex flex-col flex-1 gap-3 relative bg-white">
                {/* Brand / Category & Rating Row */}
                <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md">
                        {product.category}
                    </span>

                    {product.rating && (
                        <div className="flex items-center gap-1 text-amber-500">
                            <Star size={14} className="fill-current" />
                            <span className="text-xs font-bold text-slate-700">{product.rating.toFixed(1)}</span>
                        </div>
                    )}
                </div>

                {/* Title */}
                <Link to={`/product/${product.id}`} className="group/title">
                    <h3 className="text-slate-800 font-bold text-lg leading-snug group-hover/title:text-blue-600 transition-colors line-clamp-2">
                        {product.name}
                    </h3>
                </Link>

                {/* Price Section */}
                <div className="mt-auto pt-2 flex items-baseline gap-3">
                    <span className="text-xl font-black text-slate-900 tracking-tight">
                        ₹{discountedPrice.toLocaleString('en-IN')}
                    </span>
                    {product.discount && product.discount > 0 && (
                        <span className="text-sm text-slate-400 line-through font-medium Decoration-2 decoration-red-400/50">
                            ₹{product.price.toLocaleString('en-IN')}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
