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
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-fadeIn"
                onClick={onClose}
            />

            {/* Cart Panel */}
            <aside className="fixed right-0 top-0 z-50 h-screen w-full max-w-md bg-white shadow-xl animate-slideUp">
                <div className="flex h-full flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                        <h2 className="text-lg font-bold text-gray-900">Shopping Cart</h2>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Cart Items */}
                    <div className="flex-1 overflow-y-auto px-6 py-4">
                        {cart.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center text-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <ShoppingBag className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    Your cart is empty
                                </h3>
                                <p className="text-sm text-gray-500 mb-6">
                                    Add items to get started
                                </p>
                                <button
                                    onClick={onClose}
                                    className="px-6 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cart.map((item) => (
                                    <div
                                        key={item.product.id}
                                        className="flex gap-4 p-4 border border-gray-100 rounded-xl"
                                    >
                                        <div className="w-16 h-16 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden">
                                            <img
                                                src={item.product.image || "https://via.placeholder.com/80"}
                                                alt={item.product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium text-gray-900 text-sm line-clamp-2">
                                                {item.product.name}
                                            </h3>
                                            <p className="text-primary-600 font-bold text-sm mt-1">
                                                ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                                            </p>

                                            <div className="flex items-center gap-2 mt-2">
                                                <button
                                                    onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                                                    className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                                                >
                                                    <Minus className="w-3 h-3" />
                                                </button>
                                                <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                                                <button
                                                    onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                                    className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                                                >
                                                    <Plus className="w-3 h-3" />
                                                </button>
                                                <button
                                                    onClick={() => onRemove(item.product.id)}
                                                    className="ml-auto p-1.5 text-gray-400 hover:text-red-500"
                                                >
                                                    <Trash2 className="w-4 h-4" />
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
                        <div className="border-t border-gray-100 px-6 py-4">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-gray-600">Total</span>
                                <span className="text-xl font-bold text-gray-900">
                                    ₹{total.toLocaleString('en-IN')}
                                </span>
                            </div>
                            <Link
                                to="/checkout"
                                onClick={onClose}
                                className="block w-full py-3 bg-primary-600 text-white text-center font-semibold rounded-lg hover:bg-primary-700"
                            >
                                Checkout
                            </Link>
                        </div>
                    )}
                </div>
            </aside>
        </>
    );
}
