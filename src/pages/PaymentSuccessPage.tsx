import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Package, Download, ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../hooks/useCart';

export default function PaymentSuccessPage() {
    const navigate = useNavigate();
    const { itemCount, clearCart } = useCart();
    const [orderDetails] = useState({
        orderId: sessionStorage.getItem('last_order_id') || 'N/A',
        amount: sessionStorage.getItem('last_order_amount') || '0',
        paymentMethod: sessionStorage.getItem('last_payment_method') || 'N/A',
        transactionId: sessionStorage.getItem('last_transaction_id') || 'N/A',
    });

    // Clear sessionStorage
    useState(() => {
        // Clear cart after successful order
        setTimeout(() => clearCart(), 1000);
    });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-[120px] md:h-[140px]" />

            <main className="flex-1 py-12">
                <div className="max-w-2xl mx-auto px-4 sm:px-6">
                    {/* Success Animation */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 animate-bounce">
                            <CheckCircle className="w-12 h-12 text-green-600" strokeWidth={2} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
                            Order Placed Successfully! 🎉
                        </h1>
                        <p className="text-lg text-slate-600">
                            Thank you for shopping with Grab
                        </p>
                    </div>

                    {/* Order Details Card */}
                    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden mb-6">
                        <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4">
                            <h2 className="text-white font-bold text-lg">Order Details</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                <span className="text-slate-600 font-medium">Order ID</span>
                                <span className="font-bold text-slate-900 font-mono">
                                    #{orderDetails.orderId.slice(0, 8).toUpperCase()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                <span className="text-slate-600 font-medium">Total Amount</span>
                                <span className="font-bold text-slate-900 text-xl">
                                    ₹{Number(orderDetails.amount).toLocaleString('en-IN')}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                <span className="text-slate-600 font-medium">Payment Method</span>
                                <span className="font-semibold text-slate-900 capitalize">
                                    {orderDetails.paymentMethod.replace('_', ' ')}
                                </span>
                            </div>
                            {orderDetails.transactionId !== 'N/A' && (
                                <div className="flex justify-between items-center py-3">
                                    <span className="text-slate-600 font-medium">Transaction ID</span>
                                    <span className="font-mono text-sm text-slate-700">
                                        {orderDetails.transactionId}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Next Steps */}
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-6">
                        <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                            <Package className="w-5 h-5" />
                            What's Next?
                        </h3>
                        <ul className="space-y-2 text-blue-800">
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>You'll receive an order confirmation email shortly</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>Track your order status in "My Orders"</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>Estimated delivery: 3-5 business days</span>
                            </li>
                        </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        <button
                            onClick={() => navigate('/orders')}
                            className="flex items-center justify-center gap-2 px-6 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-lg transition-all hover:-translate-y-0.5"
                        >
                            <Package className="w-5 h-5" />
                            Track Order
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl border-2 border-slate-200 transition-all"
                        >
                            Continue Shopping
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Download Receipt */}
                    <div className="text-center mt-6">
                        <button className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold">
                            <Download className="w-4 h-4" />
                            Download Receipt
                        </button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
