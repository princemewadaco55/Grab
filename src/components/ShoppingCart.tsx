import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import type { CartItem } from "../types";

interface ShoppingCartProps {
    isOpen: boolean;
    onClose: () => void;
    cart: CartItem[];
    onUpdateQuantity: (productId: string, quantity: number) => void;
    onRemove: (productId: string) => void;
    total: number;
}

export default function ShoppingCart({
    isOpen,
    onClose,
    cart,
    onUpdateQuantity,
    onRemove,
    total,
}: ShoppingCartProps) {
    // Debug: Log cart state
    useEffect(() => {
        console.log('🛒 ShoppingCart component - isOpen:', isOpen, 'cart:', cart, 'cart length:', cart.length);
    }, [isOpen, cart]);

    // Close on ESC key (portfolio polish)
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity animate-fade-in"
                onClick={onClose}
            />

            {/* Cart Panel */}
            <aside
                className="fixed right-0 top-0 z-50 h-[100dvh] w-full max-w-md bg-white shadow-2xl animate-slide-in-right"
                role="dialog"
                aria-modal="true"
                aria-label="Shopping cart"
            >
                <div className="flex h-full flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b px-6 py-4">
                        <h2 className="text-xl font-bold text-gray-900">Shopping Cart</h2>
                        <button
                            onClick={onClose}
                            className="rounded-full p-2 transition-colors hover:bg-gray-100 active:scale-95"
                            aria-label="Close cart"
                        >
                            <X size={24} className="text-gray-600" />
                        </button>
                    </div>

                    {/* Cart Items */}
                    <div className="flex-1 overflow-y-auto px-6 py-4">
                        {cart.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center text-center">
                                <div className="mb-4 rounded-full bg-gray-100 p-6">
                                    <ShoppingBag size={48} className="text-gray-400" />
                                </div>
                                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                                    Your cart is empty
                                </h3>
                                <p className="mb-8 max-w-[200px] text-sm text-gray-500">
                                    Looks like you haven't added anything yet.
                                </p>
                                <button
                                    onClick={onClose}
                                    className="btn-ripple rounded-2xl bg-gray-900 px-8 py-3 text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all hover:bg-gray-800 active:scale-95"
                                >
                                    Start Shopping
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cart.map((item) => (
                                    <div
                                        key={item.product.id}
                                        className="flex gap-4 rounded-xl border p-4 transition-all hover:shadow-md"
                                    >
                                        {/* Image */}
                                        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                            <img
                                                src={
                                                    item.product.image ||
                                                    "https://via.placeholder.com/100"
                                                }
                                                alt={item.product.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>

                                        {/* Details */}
                                        <div className="flex flex-1 flex-col">
                                            <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-gray-900">
                                                {item.product.name}
                                            </h3>

                                            {/* Price × Quantity */}
                                            <p className="mb-2 text-sm font-bold text-primary-600">
                                                ₹{(item.product.price * item.quantity).toFixed(2)}
                                            </p>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-2 rounded-lg border">
                                                    <button
                                                        onClick={() =>
                                                            onUpdateQuantity(
                                                                item.product.id,
                                                                Math.max(1, item.quantity - 1)
                                                            )
                                                        }
                                                        className="p-1.5 transition-colors hover:bg-gray-100 active:scale-95"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus size={14} />
                                                    </button>

                                                    <span className="w-8 text-center text-sm font-semibold">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            onUpdateQuantity(
                                                                item.product.id,
                                                                Math.min(99, item.quantity + 1)
                                                            )
                                                        }
                                                        className="p-1.5 transition-colors hover:bg-gray-100 active:scale-95"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus size={14} />
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() => onRemove(item.product.id)}
                                                    className="ml-auto rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 active:scale-95"
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {cart.length > 0 && (
                        <div className="border-t px-6 py-4">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-lg font-semibold text-gray-900">
                                    Total
                                </span>
                                <span className="text-2xl font-bold text-primary-600">
                                    ₹{total.toFixed(2)}
                                </span>
                            </div>

                            <Link
                                to="/checkout"
                                onClick={onClose}
                                className="btn-ripple block w-full rounded-xl gradient-primary py-4 text-center text-sm font-black uppercase tracking-widest text-white shadow-xl transition-all hover:scale-[1.02] active:scale-95"
                            >
                                Proceed to Checkout
                            </Link>
                        </div>
                    )}
                </div>
            </aside>
        </>
    );
}
