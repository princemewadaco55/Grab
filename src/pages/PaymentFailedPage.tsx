import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw, HelpCircle } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../hooks/useCart';

export default function PaymentFailedPage() {
    const navigate = useNavigate();
    const { itemCount } = useCart();

    const failureReason = sessionStorage.getItem('payment_failure_reason') || 'Payment was not completed';

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header cartItemCount={itemCount} />
            <div className="h-[120px] md:h-[140px]" />

            <main className="flex-1 py-12">
                <div className="max-w-2xl mx-auto px-4 sm:px-6">
                    {/* Failure Icon */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-24 h-24 bg-red-100 rounded-full mb-6">
                            <XCircle className="w-12 h-12 text-red-600" strokeWidth={2} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
                            Payment Failed
                        </h1>
                        <p className="text-lg text-slate-600">
                            We couldn't process your payment
                        </p>
                    </div>

                    {/* Failure Details */}
                    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 mb-6">
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                            <p className="text-red-800 font-medium">{failureReason}</p>
                        </div>

                        <h3 className="font-bold text-slate-900 mb-3">Common Reasons:</h3>
                        <ul className="space-y-2 text-slate-600">
                            <li className="flex items-start gap-2">
                                <span className="text-slate-400 mt-1">•</span>
                                <span>Insufficient balance in account</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-slate-400 mt-1">•</span>
                                <span>Incorrect card details or expired card</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-slate-400 mt-1">•</span>
                                <span>Payment cancelled by user</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-slate-400 mt-1">•</span>
                                <span>Network or technical issue</span>
                            </li>
                        </ul>
                    </div>

                    {/* Alternative Payment Methods */}
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-6">
                        <h3 className="font-bold text-blue-900 mb-3">Try These Options:</h3>
                        <ul className="space-y-2 text-blue-800">
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">✓</span>
                                <span>Retry payment with a different method</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">✓</span>
                                <span>Use UPI for instant, fee-free payments</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">✓</span>
                                <span>Choose Cash on Delivery (if available)</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">✓</span>
                                <span>Contact your bank if issue persists</span>
                            </li>
                        </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid sm:grid-cols-2 gap-4 mb-6">
                        <button
                            onClick={() => navigate('/checkout')}
                            className="flex items-center justify-center gap-2 px-6 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-lg transition-all hover:-translate-y-0.5"
                        >
                            <RefreshCw className="w-5 h-5" />
                            Retry Payment
                        </button>
                        <button
                            onClick={() => navigate('/cart')}
                            className="flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl border-2 border-slate-200 transition-all"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Cart
                        </button>
                    </div>

                    {/* Help Section */}
                    <div className="text-center">
                        <div className="inline-flex items-center gap-2 text-slate-600">
                            <HelpCircle className="w-5 h-5" />
                            <span>Need help?</span>
                            <a href="mailto:support@grab.com" className="text-primary-600 hover:underline font-semibold">
                                Contact Support
                            </a>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
