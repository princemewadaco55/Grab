import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck, Shield } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';

export default function CartPage() {
    const navigate = useNavigate();
    const { cart, updateQuantity, removeFromCart, total, itemCount, clearCart } = useCart();
    const { toasts, addToast, removeToast } = useToast();
    const [removingIds, setRemovingIds] = useState<string[]>([]);

    const handleRemove = async (productId: string, productName: string) => {
        setRemovingIds(prev => [...prev, productId]);

        // Wait for animation
        await new Promise(resolve => setTimeout(resolve, 300));

        removeFromCart(productId);
        addToast(`Removed ${productName}`, 'info');
        setRemovingIds(prev => prev.filter(id => id !== productId));
    };

    const shipping = total >= 499 ? 0 : 49;
    const grandTotal = total + shipping;

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-white flex flex-col font-sans">
                <Header cartItemCount={0} />
                <div className="h-28 lg:h-32" />

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="relative">
                        <div className="absolute inset-0 bg-blue-100/50 rounded-full blur-2xl transform scale-150" />
                        <div className="relative w-32 h-32 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-8 border border-blue-50">
                            <ShoppingBag className="w-16 h-16 text-blue-600" strokeWidth={1.5} />
                        </div>
                    </div>

                    <h2 className="text-3xl font-black text-gray-900 mb-3 text-center">Your cart is empty</h2>
                    <p className="text-gray-500 mb-8 max-w-md text-center text-lg leading-relaxed">
                        Looks like you haven't discovered our amazing products yet.
                    </p>

                    <Link
                        to="/"
                        className="px-8 py-4 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-gray-800 hover:scale-105 transition-all flex items-center gap-2 group"
                    >
                        Start Shopping
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </main>

                <Footer />
                <ToastContainer toasts={toasts} onRemove={removeToast} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Header cartItemCount={itemCount} />
            <div className="h-28 lg:h-32" />

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                {/* Header Section */}
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">Shopping Cart</h1>
                        <p className="text-gray-500 mt-2 font-medium">
                            You have <span className="text-blue-600 font-bold">{itemCount} items</span> in your cart
                        </p>
                    </div>

                    <button
                        onClick={() => { clearCart(); addToast('Cart cleared', 'info'); }}
                        className="hidden sm:flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-600 px-4 py-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        Clear Cart
                    </button>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
                    {/* Cart Items List */}
                    <div className="lg:col-span-8 space-y-6">
                        {cart.map((item) => (
                            <div
                                key={item.product.id}
                                className={`bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-6 transition-all duration-300 ease-out hover:shadow-md ${removingIds.includes(item.product.id)
                                    ? 'opacity-0 scale-95 translate-x-4'
                                    : 'opacity-100 scale-100 translate-x-0'
                                    }`}
                            >
                                {/* Product Image */}
                                <Link to={`/product/${item.product.id}`} className="block flex-shrink-0">
                                    <div className="w-full sm:w-32 h-32 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-center relative overflow-hidden group">
                                        <img
                                            src={item.product.image || 'https://via.placeholder.com/150'}
                                            alt={item.product.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                    </div>
                                </Link>

                                {/* Product Details */}
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start gap-4">
                                            <div>
                                                <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                                                    {item.product.category || 'Product'}
                                                </p>
                                                <Link to={`/product/${item.product.id}`}>
                                                    <h3 className="text-lg font-bold text-gray-900 hover:text-blue-600 transition-colors line-clamp-1">
                                                        {item.product.name}
                                                    </h3>
                                                </Link>
                                            </div>
                                            <p className="text-xl font-black text-gray-900">
                                                ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Row */}
                                    <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-50">
                                        {/* Quantity Selector */}
                                        <div className="flex items-center bg-gray-50 rounded-xl p-1 border border-gray-200">
                                            <button
                                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg transition-all shadow-sm disabled:opacity-50 disabled:hover:bg-transparent"
                                                disabled={item.quantity <= 1}
                                            >
                                                <Minus className="w-3.5 h-3.5" strokeWidth={3} />
                                            </button>
                                            <span className="w-12 text-center text-sm font-bold text-gray-900">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg transition-all shadow-sm"
                                            >
                                                <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                                            </button>
                                        </div>

                                        {/* Remove Button */}
                                        <button
                                            onClick={() => handleRemove(item.product.id, item.product.name)}
                                            className="text-sm font-semibold text-gray-400 hover:text-red-500 hover:underline decoration-2 underline-offset-4 transition-all flex items-center gap-1"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            <span className="hidden sm:inline">Remove</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 lg:p-8 sticky top-36">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-gray-600 font-medium">
                                    <span>Subtotal</span>
                                    <span className="text-gray-900">₹{total.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 font-medium">
                                    <span>Shipping</span>
                                    {shipping === 0 ? (
                                        <span className="text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded-md text-sm">FREE</span>
                                    ) : (
                                        <span className="text-gray-900">₹{shipping}</span>
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-dashed border-gray-200 py-6 mb-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-lg font-bold text-gray-900">Total</span>
                                    <div className="text-right">
                                        <span className="text-3xl font-black text-gray-900 block leading-none">
                                            ₹{grandTotal.toLocaleString('en-IN')}
                                        </span>
                                        <span className="text-xs text-gray-500 font-medium mt-1 inline-block">
                                            Inclusive of all taxes
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 transform transition-all active:scale-[0.98] flex items-center justify-center gap-2 group mb-4"
                            >
                                Navigate to Checkout
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>

                            {shipping > 0 && (
                                <p className="text-xs text-center text-amber-600 font-medium bg-amber-50 py-2 rounded-lg border border-amber-100">
                                    Add <span className="font-bold">₹{499 - total}</span> more for free shipping!
                                </p>
                            )}

                            {/* Trust Badges */}
                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 bg-gray-50 p-3 rounded-xl">
                                    <Shield className="w-5 h-5 text-green-500" />
                                    <span>Secure<br />Payment</span>
                                </div>
                                <div className="flex items-center gap-3 text-xs font-semibold text-gray-500 bg-gray-50 p-3 rounded-xl">
                                    <Truck className="w-5 h-5 text-blue-500" />
                                    <span>Fast<br />Delivery</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
            <ToastContainer toasts={toasts} onRemove={removeToast} />
        </div>
    );
}
