import { X, ShoppingCart, Star, Heart } from 'lucide-react';
import type { Product } from '../types';

interface ProductQuickViewProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    onAddToCart: (e: React.MouseEvent, product: Product) => void;
    isWishlisted?: boolean;
    onWishlistToggle?: (productId: string) => void;
}

export default function ProductQuickView({
    product,
    isOpen,
    onClose,
    onAddToCart,
    isWishlisted,
    onWishlistToggle,
}: ProductQuickViewProps) {
    if (!product || !isOpen) return null;

    const discountedPrice = product.discount
        ? product.price * (1 - product.discount / 100)
        : product.price;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Modal Content */}
            <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl flex flex-col md:flex-row transform transition-all scale-100 opacity-100">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 z-20 rounded-full bg-white/80 p-2 shadow-md backdrop-blur-sm transition-all hover:bg-white hover:text-red-500 active:scale-95"
                >
                    <X size={20} />
                </button>

                {/* Left Side: Image */}
                <div className="relative h-64 w-full bg-gray-50 md:h-auto md:w-1/2 flex items-center justify-center">
                    <img
                        src={product.image || 'https://via.placeholder.com/600x600?text=Product'}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain p-8"
                    />
                    {product.discount && (
                        <div className="absolute left-6 top-6 rounded-full bg-orange-500 px-4 py-2 text-xs font-black text-white shadow-lg">
                            {product.discount}% OFF
                        </div>
                    )}
                </div>

                {/* Right Side: Details */}
                <div className="flex w-full flex-col p-8 md:w-1/2 bg-white">
                    <div className="mb-6">
                        <p className="mb-2 text-xs font-black uppercase tracking-widest text-blue-500">
                            {product.category}
                        </p>
                        <h2 className="mb-4 text-3xl font-black text-gray-900 leading-tight">
                            {product.name}
                        </h2>

                        <div className="flex items-center gap-4">
                            <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={18}
                                        className={
                                            i < Math.floor(product.rating || 0)
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-200'
                                        }
                                    />
                                ))}
                            </div>
                            <span className="text-sm font-bold text-gray-400">
                                {product.reviews || 0} Reviews
                            </span>
                        </div>
                    </div>

                    <p className="mb-8 text-lg text-gray-600 leading-relaxed">
                        Experience the peak of quality and design. This premium {product.category?.toLowerCase()} product
                        is crafted for those who deserve the very best. Elevate your lifestyle today.
                    </p>

                    <div className="mb-8 flex items-baseline gap-4">
                        <span className="text-4xl font-black text-gray-900">
                            ₹{discountedPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </span>
                        {product.discount && (
                            <span className="text-xl font-medium text-gray-400 line-through">
                                ₹{product.price.toLocaleString('en-IN')}
                            </span>
                        )}
                    </div>

                    <div className="mt-auto flex gap-4">
                        <button
                            onClick={(e) => {
                                onAddToCart(e, product);
                                onClose();
                            }}
                            className="flex flex-1 items-center justify-center gap-3 rounded-2xl bg-blue-600 py-4 text-sm font-black text-white shadow-xl transition-all hover:bg-blue-700 active:scale-95"
                        >
                            <ShoppingCart size={20} />
                            <span>ADD TO CART</span>
                        </button>
                        <button
                            onClick={() => {
                                onWishlistToggle?.(product.id);
                            }}
                            className={`rounded-2xl border-2 p-4 transition-all active:scale-95 ${isWishlisted
                                ? 'border-red-100 bg-red-50 text-red-500'
                                : 'border-gray-100 text-gray-400 hover:border-red-100 hover:text-red-500'
                                }`}
                        >
                            <Heart size={24} className={isWishlisted ? 'fill-current' : ''} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
