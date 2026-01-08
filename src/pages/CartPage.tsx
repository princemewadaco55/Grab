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

    const handleRemove = (productId: string, productName: string) => {
        removeFromCart(productId);
        addToast(`Removed ${productName}`, 'info');
    };

    const shipping = total >= 499 ? 0 : 49;
    const grandTotal = total + shipping;

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Header cartItemCount={0} />
                <div className="h-[120px] md:h-[140px]" />

                <main className="flex-1 flex items-center justify-center px-4">
                    <div className="text-center max-w-md">
                        <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-accent-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <ShoppingBag className="w-12 h-12 text-primary-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
                        <p className="text-slate-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
                        <Link to="/" className="btn btn-primary px-8 py-3">
                            Start Shopping <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </main>

                <Footer />
                <ToastContainer toasts={toasts} onRemove={removeToast} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-32 sm:h-36 md:h-40" />

            <main className="flex-1 py-6">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-2 text-sm mb-6">
                        <Link to="/" className="text-slate-500 hover:text-primary-600">Home</Link>
                        <span className="text-slate-400">/</span>
                        <span className="text-slate-900 font-medium">Shopping Cart</span>
                    </nav>

                    <div className="flex items-center gap-4 mb-6">
                        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
                        <span className="px-3 py-1 bg-primary-100 text-primary-700 text-sm font-semibold rounded-full">
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </span>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Items */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.map((item) => (
                                <div key={item.product.id} className="bg-white rounded-2xl shadow-soft p-4 sm:p-5 border border-slate-100">
                                    <div className="flex gap-4">
                                        <Link to={`/product/${item.product.id}`} className="w-24 h-24 sm:w-28 sm:h-28 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0">
                                            <img
                                                src={item.product.image || 'https://via.placeholder.com/100'}
                                                alt={item.product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </Link>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between gap-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-primary-600 uppercase">{item.product.category}</p>
                                                    <Link to={`/product/${item.product.id}`}>
                                                        <h3 className="font-semibold text-slate-800 line-clamp-2 hover:text-primary-600 mt-1">
                                                            {item.product.name}
                                                        </h3>
                                                    </Link>
                                                </div>
                                                <button
                                                    onClick={() => handleRemove(item.product.id, item.product.name)}
                                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors h-fit"
                                                    title="Remove item"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between mt-4">
                                                <div className="flex items-center border border-slate-200 rounded-lg">
                                                    <button
                                                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                                        className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-50 rounded-l-lg transition-colors"
                                                        disabled={item.quantity <= 1}
                                                    >
                                                        <Minus className="w-4 h-4" />
                                                    </button>
                                                    <span className="w-10 text-center font-semibold text-slate-900">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                                        className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-50 rounded-r-lg transition-colors"
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-slate-900">
                                                        ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        ₹{item.product.price.toLocaleString('en-IN')} each
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <button
                                onClick={() => { clearCart(); addToast('Cart cleared', 'info'); }}
                                className="text-sm text-red-500 hover:text-red-600 font-medium hover:underline"
                            >
                                Clear entire cart
                            </button>
                        </div>

                        {/* Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-36 border border-slate-100">
                                <h2 className="font-bold text-slate-900 text-lg mb-6">Order Summary</h2>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Subtotal ({itemCount} items)</span>
                                        <span className="font-semibold text-slate-900">₹{total.toLocaleString('en-IN')}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Shipping</span>
                                        {shipping === 0 ? (
                                            <span className="font-semibold text-green-600">FREE</span>
                                        ) : (
                                            <span className="font-semibold text-slate-900">₹{shipping}</span>
                                        )}
                                    </div>
                                    {shipping > 0 && (
                                        <p className="text-xs text-slate-500 bg-amber-50 p-2 rounded-lg">
                                            Add ₹{499 - total} more for free shipping!
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-slate-200 pt-4 mb-6">
                                    <div className="flex justify-between">
                                        <span className="font-bold text-slate-900 text-lg">Total</span>
                                        <span className="text-2xl font-bold text-slate-900">₹{grandTotal.toLocaleString('en-IN')}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Including all taxes</p>
                                </div>

                                <button
                                    onClick={() => navigate('/checkout')}
                                    className="w-full btn btn-primary py-4 text-base mb-4"
                                >
                                    Proceed to Checkout <ArrowRight className="w-5 h-5" />
                                </button>

                                <Link to="/" className="block text-center text-sm text-primary-600 font-medium hover:underline">
                                    ← Continue Shopping
                                </Link>

                                {/* Trust */}
                                <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Shield className="w-4 h-4 text-green-600" />
                                        Secure checkout
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Truck className="w-4 h-4 text-primary-600" />
                                        Free delivery over ₹499
                                    </div>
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
